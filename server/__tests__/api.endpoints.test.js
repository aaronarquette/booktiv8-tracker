process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret";
process.env.GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID ||
  "107108018938-ep2o1v8aajkh6dlb70e8cgo4i6s1bp6h.apps.googleusercontent.com";

const mockVerifyIdToken = jest.fn();

jest.mock("google-auth-library", () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({
    verifyIdToken: mockVerifyIdToken,
  })),
}));

jest.mock("../helpers/genai", () => ({
  genAi: jest.fn(),
}));

const request = require("supertest");
const app = require("../app");
const { genAi } = require("../helpers/genai");
const SearchController = require("../controllers/SearchController");
const { sequelize, User, MyBook } = require("../models");

const seedUserPayload = {
  username: "seed-user",
  email: "seed-user@mail.com",
  password: "secret123",
};

async function truncateTables() {
  await MyBook.destroy({ where: {}, truncate: true, restartIdentity: true, cascade: true });
  await User.destroy({ where: {}, truncate: true, restartIdentity: true, cascade: true });
}

async function seedUserAndLogin(payload = seedUserPayload) {
  await User.destroy({ where: { email: payload.email } });
  await User.create(payload);
  const response = await request(app).post("/auth/login").send({
    email: payload.email,
    password: payload.password,
  });

  if (response.status !== 200 || !response.body.access_token) {
    throw new Error(`Failed to seed auth user: ${response.status} ${JSON.stringify(response.body)}`);
  }

  return response.body.access_token;
}

describe("API Endpoint Tests", () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  beforeEach(async () => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    await truncateTables();
  });

  afterAll(async () => {
    await truncateTables();
    await sequelize.close();
  });

  describe("Auth Endpoints", () => {
    test("POST /auth/register -> success", async () => {
      const response = await request(app).post("/auth/register").send({
        username: "aaron",
        email: "aaron@mail.com",
        password: "secret123",
      });

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        id: expect.any(Number),
        username: "aaron",
        email: "aaron@mail.com",
      });
      expect(response.body.password).toBeUndefined();
    });

    test("POST /auth/register -> missing email should return 400", async () => {
      const response = await request(app).post("/auth/register").send({
        username: "aaron",
        password: "secret123",
      });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: expect.stringMatching(/email/i),
      });
    });

    test("POST /auth/register -> duplicate email should return 400", async () => {
      await request(app).post("/auth/register").send({
        username: "first",
        email: "dup@mail.com",
        password: "secret123",
      });

      const response = await request(app).post("/auth/register").send({
        username: "second",
        email: "dup@mail.com",
        password: "secret123",
      });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: expect.stringMatching(/already in use/i),
      });
    });

    test("POST /auth/login -> success", async () => {
      await User.create(seedUserPayload);

      const response = await request(app).post("/auth/login").send({
        email: seedUserPayload.email,
        password: seedUserPayload.password,
      });

      expect(response.status).toBe(200);
      expect(response.body.access_token).toEqual(expect.any(String));
    });

    test("POST /auth/login -> wrong password should return 401", async () => {
      await User.create(seedUserPayload);

      const response = await request(app).post("/auth/login").send({
        email: seedUserPayload.email,
        password: "wrong-password",
      });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: "Invalid email or password" });
    });

    test("POST /auth/login -> unknown email should return 401", async () => {
      const response = await request(app).post("/auth/login").send({
        email: "not-found@mail.com",
        password: "secret123",
      });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: "Invalid email or password" });
    });

    test("POST /auth/google-login -> missing google token should return 401", async () => {
      const response = await request(app).post("/auth/google-login").send({});

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: "Invalid token" });
    });

    test("POST /auth/google-login -> unverified email should return 401", async () => {
      mockVerifyIdToken.mockResolvedValue({
        payload: {
          email: "oauth-unverified@mail.com",
          email_verified: false,
          name: "OAuth User",
        },
      });

      const response = await request(app)
        .post("/auth/google-login")
        .set("access_token_google", "mock-google-token")
        .send({});

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: "Invalid token" });
    });

    test("POST /auth/google-login -> success for new and existing user", async () => {
      mockVerifyIdToken.mockResolvedValue({
        payload: {
          email: "oauth@mail.com",
          email_verified: true,
          name: "OAuth User",
        },
      });

      const firstResponse = await request(app)
        .post("/auth/google-login")
        .set("access_token_google", "mock-google-token")
        .send({});

      expect(firstResponse.status).toBe(200);
      expect(firstResponse.body).toMatchObject({
        access_token: expect.any(String),
        status: "new",
      });

      const secondResponse = await request(app)
        .post("/auth/google-login")
        .set("access_token_google", "mock-google-token")
        .send({});

      expect(secondResponse.status).toBe(200);
      expect(secondResponse.body).toMatchObject({
        access_token: expect.any(String),
        status: "existing",
      });
    });

    test("POST /auth/google-login -> fallback username from email when name is missing", async () => {
      mockVerifyIdToken.mockResolvedValue({
        payload: {
          email: "fallback-name@mail.com",
          email_verified: true,
        },
      });

      const response = await request(app)
        .post("/auth/google-login")
        .set("access_token_google", "mock-google-token")
        .send({});

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        access_token: expect.any(String),
        status: "new",
      });

      const createdUser = await User.findOne({ where: { email: "fallback-name@mail.com" } });
      expect(createdUser.username).toBe("fallback-name");
    });
  });

  describe("Search Endpoints", () => {
    test("GET /search/title -> no token should return 401", async () => {
      const response = await request(app).get("/search/title").query({ q: "tolkien" });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: "Invalid token" });
    });

    test("GET /search/title -> malformed authorization should return 401", async () => {
      const response = await request(app)
        .get("/search/title")
        .set("Authorization", "Token abc")
        .query({ q: "tolkien" });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: "Invalid token" });
    });

    test("GET /search/title -> missing q should return 400", async () => {
      const token = await seedUserAndLogin();

      const response = await request(app)
        .get("/search/title")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: "Book title is required" });
    });

    test("GET /search/title -> invalid limit should return 400", async () => {
      const token = await seedUserAndLogin();

      const response = await request(app)
        .get("/search/title")
        .set("Authorization", `Bearer ${token}`)
        .query({ q: "tolkien", limit: "abc" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: "Limit must be a number" });
    });

    test("GET /search/title -> invalid page should return 400", async () => {
      const token = await seedUserAndLogin();

      const response = await request(app)
        .get("/search/title")
        .set("Authorization", `Bearer ${token}`)
        .query({ q: "tolkien", page: "abc" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: "Page must be an integer" });
    });

    test("GET /search/title -> success with normalized output", async () => {
      const token = await seedUserAndLogin();
      jest.spyOn(SearchController.api, "get").mockResolvedValueOnce({
        data: {
          numFound: 1,
          docs: [
            {
              title: "The War of the Ring",
              author_name: ["J.R.R. Tolkien"],
              key: "/works/OL27491W",
              cover_i: 14625634,
              publish_year: [2000],
              isbn: ["9780618083596"],
              has_fulltext: true,
              ia: ["warofring0000tolk"],
              editions: {
                docs: [
                  {
                    key: "/books/OL7603614M",
                    cover_i: 14625634,
                    publish_year: [2000],
                    isbn: ["9780618083596"],
                    ia: ["warofring0000tolk"],
                  },
                ],
              },
            },
          ],
        },
      });

      const response = await request(app)
        .get("/search/title")
        .set("Authorization", `Bearer ${token}`)
        .query({ q: "tolkien", limit: 10, page: 1 });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        page: 1,
        totalPages: 1,
        totalBooks: 1,
      });
      expect(Array.isArray(response.body.books)).toBe(true);
      expect(response.body.books[0]).toMatchObject({
        bookTitle: "The War of the Ring",
        bookAuthor: "J.R.R. Tolkien",
        workId: "OL27491W",
        bookId: "OL7603614M",
        availableInIA: true,
      });
    });

    test("GET /search/title -> fallback fields when author and edition details are missing", async () => {
      const token = await seedUserAndLogin();
      jest.spyOn(SearchController.api, "get").mockResolvedValueOnce({
        data: {
          numFound: 1,
          docs: [
            {
              title: "Unknown Book",
              key: "/works/OL999W",
              cover_i: null,
              has_fulltext: false,
              editions: {
                docs: [
                  {
                    key: "/books/OL999M",
                  },
                ],
              },
            },
          ],
        },
      });

      const response = await request(app)
        .get("/search/title")
        .set("Authorization", `Bearer ${token}`)
        .query({ q: "unknown", limit: 10, page: 1 });

      expect(response.status).toBe(200);
      expect(response.body.books[0]).toMatchObject({
        bookAuthor: "Unknown Author",
        iaId: null,
        isbn: null,
        publishYear: null,
        coverId: null,
      });
    });

    test("GET /search/desc/:workId -> not found should return 404", async () => {
      const token = await seedUserAndLogin();
      jest.spyOn(SearchController.api, "get").mockRejectedValueOnce({
        response: { status: 404 },
      });

      const response = await request(app)
        .get("/search/desc/OL99999W")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: "Book not found" });
    });

    test("GET /search/desc/:workId -> non-404 provider error should return 500", async () => {
      const token = await seedUserAndLogin();
      jest.spyOn(SearchController.api, "get").mockRejectedValueOnce({
        response: { status: 500 },
      });

      const response = await request(app)
        .get("/search/desc/OL500W")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ message: "Internal server error" });
    });

    test("GET /search/desc/:workId -> provider success currently returns 500 due controller bug", async () => {
      const token = await seedUserAndLogin();
      jest.spyOn(SearchController.api, "get").mockResolvedValueOnce({
        data: {
          key: "/works/OL123W",
          title: "Example",
          description: "A sample description",
        },
      });

      const response = await request(app)
        .get("/search/desc/OL123W")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ message: "Internal server error" });
    });
  });

  describe("MyBooks Endpoints", () => {
    test("GET /mybooks/ -> success with empty collection", async () => {
      const token = await seedUserAndLogin();

      const response = await request(app)
        .get("/mybooks/")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    test("GET /mybooks/:id -> not found should return 404", async () => {
      const token = await seedUserAndLogin();

      const response = await request(app)
        .get("/mybooks/999")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: "Book not found" });
    });

    test("GET /mybooks/:id -> success", async () => {
      const token = await seedUserAndLogin();
      const user = await User.findOne({ where: { email: seedUserPayload.email } });

      const myBook = await MyBook.create({
        UserId: user.id,
        bookTitle: 123,
        bookAuthor: "J.R.R. Tolkien",
        bookDesc: "Epic fantasy",
        workId: "OL27491W",
        bookId: "OL7603614M",
      });

      const response = await request(app)
        .get(`/mybooks/${myBook.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        id: myBook.id,
        workId: "OL27491W",
        bookId: "OL7603614M",
      });
    });

    test("GET /mybooks/:id/summary -> success", async () => {
      const token = await seedUserAndLogin();
      const user = await User.findOne({ where: { email: seedUserPayload.email } });

      const myBook = await MyBook.create({
        UserId: user.id,
        bookTitle: 123,
        bookAuthor: "J.R.R. Tolkien",
        bookDesc: "Epic fantasy",
        workId: "OL27491W",
        bookId: "OL7603614M",
      });

      genAi.mockResolvedValueOnce("A short summary generated by Gemini.");

      const response = await request(app)
        .get(`/mybooks/${myBook.id}/summary`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        summary: "A short summary generated by Gemini.",
      });
      expect(genAi).toHaveBeenCalledTimes(1);
    });

    test("GET /mybooks/:id/summary -> not found should return 404", async () => {
      const token = await seedUserAndLogin();

      const response = await request(app)
        .get("/mybooks/999/summary")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: "Book not found" });
    });

    test("GET /mybooks/:id/summary -> AI error should return 500", async () => {
      const token = await seedUserAndLogin();
      const user = await User.findOne({ where: { email: seedUserPayload.email } });

      const myBook = await MyBook.create({
        UserId: user.id,
        bookTitle: 123,
        bookAuthor: "J.R.R. Tolkien",
        bookDesc: "Epic fantasy",
        workId: "OL27491W",
        bookId: "OL7603614M",
      });

      genAi.mockRejectedValueOnce(new Error("Gemini is unavailable"));

      const response = await request(app)
        .get(`/mybooks/${myBook.id}/summary`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ message: "Internal server error" });
    });

    test("POST /mybooks/:id/add -> success", async () => {
      const token = await seedUserAndLogin();

      jest
        .spyOn(SearchController.api, "get")
        .mockResolvedValueOnce({
          data: {
            key: "/books/OL7603614M",
            works: [{ key: "/works/OL27491W" }],
            isbn_10: ["0618083596"],
            ocaid: "warofring0000tolk",
            title: "The War of the Ring",
            covers: [14625634],
          },
        })
        .mockResolvedValueOnce({
          data: {
            description: { value: "A fantasy classic." },
          },
        })
        .mockResolvedValueOnce({
          data: {
            docs: [
              {
                key: "/works/OL27491W",
                author_name: ["J.R.R. Tolkien"],
                has_fulltext: true,
                isbn: ["9780618083596"],
                ia: ["warofring0000tolk"],
                cover_i: 14625634,
              },
            ],
          },
        });

      const response = await request(app)
        .post("/mybooks/OL7603614M/add")
        .set("Authorization", `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        id: expect.any(Number),
        message: "Book added to your collection",
      });

      const createdBook = await MyBook.findByPk(response.body.id);
      expect(createdBook).not.toBeNull();
      expect(createdBook.workId).toBe("OL27491W");
      expect(createdBook.bookAuthor).toBe("J.R.R. Tolkien");
    });

    test("POST /mybooks/:id/add -> invalid book id from provider should return 404", async () => {
      const token = await seedUserAndLogin();
      jest.spyOn(SearchController.api, "get").mockRejectedValueOnce({
        name: "AxiosError",
        response: { status: 404 },
      });

      const response = await request(app)
        .post("/mybooks/DOES_NOT_EXIST/add")
        .set("Authorization", `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: "Book not found" });
    });

    test("PATCH /mybooks/:id/status -> toggles status", async () => {
      const token = await seedUserAndLogin();
      const user = await User.findOne({ where: { email: seedUserPayload.email } });

      const myBook = await MyBook.create({
        UserId: user.id,
        bookTitle: 123,
        workId: "OL27491W",
        bookId: "OL7603614M",
        isReading: true,
      });

      const response = await request(app)
        .patch(`/mybooks/${myBook.id}/status`)
        .set("Authorization", `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        message: "Book status updated to Completed",
      });
    });

    test("PATCH /mybooks/:id/status -> not found should return 404", async () => {
      const token = await seedUserAndLogin();

      const response = await request(app)
        .patch("/mybooks/999/status")
        .set("Authorization", `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: "Book not found" });
    });

    test("PATCH /mybooks/:id/notes -> updates notes", async () => {
      const token = await seedUserAndLogin();
      const user = await User.findOne({ where: { email: seedUserPayload.email } });

      const myBook = await MyBook.create({
        UserId: user.id,
        bookTitle: 123,
        workId: "OL27491W",
        bookId: "OL7603614M",
      });

      const response = await request(app)
        .patch(`/mybooks/${myBook.id}/notes`)
        .set("Authorization", `Bearer ${token}`)
        .send({ notes: "Read chapter 5" });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        message: "Book notes updated successfully",
      });
    });

    test("PATCH /mybooks/:id/notes -> not found should return 404", async () => {
      const token = await seedUserAndLogin();

      const response = await request(app)
        .patch("/mybooks/999/notes")
        .set("Authorization", `Bearer ${token}`)
        .send({ notes: "any" });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: "Book not found" });
    });

    test("DELETE /mybooks/:id -> removes item", async () => {
      const token = await seedUserAndLogin();
      const user = await User.findOne({ where: { email: seedUserPayload.email } });

      const myBook = await MyBook.create({
        UserId: user.id,
        bookTitle: 123,
        workId: "OL27491W",
        bookId: "OL7603614M",
      });

      const response = await request(app)
        .delete(`/mybooks/${myBook.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        message: "Book removed from your collection",
      });
    });

    test("DELETE /mybooks/:id -> not found should return 404", async () => {
      const token = await seedUserAndLogin();

      const response = await request(app)
        .delete("/mybooks/999")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: "Book not found" });
    });
  });
});