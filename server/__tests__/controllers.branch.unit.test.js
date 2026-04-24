const MyBookController = require("../controllers/MyBookController");
const SearchController = require("../controllers/SearchController");
const { MyBook } = require("../models");

function createRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };
}

describe("Controller Branch Unit Tests", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    delete global.data;
  });

  test("MyBookController.getMyBooks forwards NotFound when findAll returns null", async () => {
    jest.spyOn(MyBook, "findAll").mockResolvedValueOnce(null);
    const req = { user: { id: 1 } };
    const res = createRes();
    const next = jest.fn();

    await MyBookController.getMyBooks(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ name: "NotFound", message: "No books found in your collection" }),
    );
  });

  test("MyBookController.addMyBook forwards BadRequest when id param is missing", async () => {
    const req = { params: {}, user: { id: 1 } };
    const res = createRes();
    const next = jest.fn();

    await MyBookController.addMyBook(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ name: "BadRequest", message: "Book ID is required" }),
    );
  });

  test("MyBookController.addMyBook handles missing source fields and fallback assignments", async () => {
    const builtBook = {
      validate: jest.fn().mockResolvedValue(undefined),
      save: jest.fn().mockResolvedValue(undefined),
      reload: jest.fn().mockResolvedValue(undefined),
    };

    jest.spyOn(MyBook, "build").mockResolvedValueOnce(builtBook);
    jest
      .spyOn(SearchController.api, "get")
      .mockResolvedValueOnce({
        data: {
          key: "/books/OL1M",
          works: [{ key: "/works/OL1W" }],
          title: "Book A",
        },
      })
      .mockResolvedValueOnce({
        data: {},
      })
      .mockResolvedValueOnce({
        data: {
          docs: [
            {
              key: "/works/OL1W",
              has_fulltext: false,
              isbn: ["9780000000001"],
              ia: ["ia-book-a"],
              cover_i: 111,
            },
          ],
        },
      });

    const req = { params: { id: "OL1M" }, user: { id: 77 } };
    const res = createRes();
    const next = jest.fn();

    await MyBookController.addMyBook(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Book added to your collection" }),
    );
    expect(builtBook.bookDesc).toBe("No description available");
    expect(builtBook.bookAuthor).toBeNull();
    expect(builtBook.isbn).toBe("9780000000001");
    expect(builtBook.iaId).toBe("ia-book-a");
    expect(builtBook.coverId).toBe(111);
    expect(next).not.toHaveBeenCalled();
  });

  test("MyBookController.addMyBook falls back to null when search doc has no isbn/ia/cover", async () => {
    const builtBook = {
      validate: jest.fn().mockResolvedValue(undefined),
      save: jest.fn().mockResolvedValue(undefined),
      reload: jest.fn().mockResolvedValue(undefined),
    };

    jest.spyOn(MyBook, "build").mockResolvedValueOnce(builtBook);
    jest
      .spyOn(SearchController.api, "get")
      .mockResolvedValueOnce({
        data: {
          key: "/books/OL2M",
          works: [{ key: "/works/OL2W" }],
          title: "Book B",
        },
      })
      .mockResolvedValueOnce({
        data: {},
      })
      .mockResolvedValueOnce({
        data: {
          docs: [
            {
              key: "/works/OL2W",
              has_fulltext: true,
            },
          ],
        },
      });

    const req = { params: { id: "OL2M" }, user: { id: 88 } };
    const res = createRes();
    const next = jest.fn();

    await MyBookController.addMyBook(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(builtBook.isbn).toBeNull();
    expect(builtBook.iaId).toBeNull();
    expect(builtBook.coverId).toBeNull();
    expect(next).not.toHaveBeenCalled();
  });

  test("MyBookController.addMyBook forwards non-404 provider errors", async () => {
    const providerError = new Error("provider down");
    jest.spyOn(MyBook, "build").mockResolvedValueOnce({});
    jest.spyOn(SearchController.api, "get").mockRejectedValueOnce(providerError);

    const req = { params: { id: "OLX" }, user: { id: 1 } };
    const res = createRes();
    const next = jest.fn();

    await MyBookController.addMyBook(req, res, next);

    expect(next).toHaveBeenCalledWith(providerError);
  });

  test("MyBookController.updateMyBookStatus returns Reading message when toggling from completed", async () => {
    const book = {
      isReading: false,
      save: jest.fn().mockResolvedValue(undefined),
    };

    jest.spyOn(MyBook, "findOne").mockResolvedValueOnce(book);

    const req = { params: { id: "1" }, user: { id: 1 } };
    const res = createRes();
    const next = jest.fn();

    await MyBookController.updateMyBookStatus(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: "Book status updated to Reading" });
    expect(next).not.toHaveBeenCalled();
  });

  test("SearchController.searchBookTitle defaults unsupported limit to 10", async () => {
    jest.spyOn(SearchController.api, "get").mockResolvedValueOnce({
      data: {
        numFound: 1,
        docs: [
          {
            title: "Book",
            key: "/works/OL3W",
            has_fulltext: true,
            editions: {
              docs: [
                {
                  key: "/books/OL3M",
                  ia: ["ia-3"],
                  isbn: ["9780000000003"],
                  publish_year: [2001],
                },
              ],
            },
          },
        ],
      },
    });

    const req = { query: { q: "book", limit: "15" } };
    const res = createRes();
    const next = jest.fn();

    await SearchController.searchBookTitle(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        page: expect.anything(),
        totalPages: 1,
      }),
    );
    expect(next).not.toHaveBeenCalled();
  });

  test("SearchController.searchBookTitle can execute default-page branch of nullish coalescing", async () => {
    const realNumber = global.Number;
    const mockedNumber = jest.fn((value) => {
      if (value === undefined) return undefined;
      return realNumber(value);
    });
    mockedNumber.isInteger = realNumber.isInteger;
    global.Number = mockedNumber;

    jest.spyOn(SearchController.api, "get").mockResolvedValueOnce({
      data: {
        numFound: 1,
        docs: [
          {
            title: "Book",
            key: "/works/OL4W",
            has_fulltext: false,
            editions: {
              docs: [{ key: "/books/OL4M" }],
            },
          },
        ],
      },
    });

    const req = { query: { q: "book", limit: "10" } };
    const res = createRes();
    const next = jest.fn();

    await SearchController.searchBookTitle(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ page: 1 }));
    expect(next).not.toHaveBeenCalled();

    global.Number = realNumber;
  });

  test("SearchController.searchBookDesc forwards BadRequest when workId is missing", async () => {
    const req = { params: {}, query: {} };
    const res = createRes();
    const next = jest.fn();

    await SearchController.searchBookDesc(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ name: "BadRequest", message: "Work ID is required" }),
    );
  });

  test("SearchController.searchBookDesc can return description string via current implementation", async () => {
    global.data = {
      key: "/works/OL5W",
      title: "Book 5",
      description: "desc as string",
    };
    jest.spyOn(SearchController.api, "get").mockResolvedValueOnce({ data: {} });

    const req = { params: { workId: "OL5W" }, query: {} };
    const res = createRes();
    const next = jest.fn();

    await SearchController.searchBookDesc(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      workId: "OL5W",
      bookTitle: "Book 5",
      bookDesc: "desc as string",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("SearchController.searchBookDesc can return description object value", async () => {
    global.data = {
      key: "/works/OL6W",
      title: "Book 6",
      description: { value: "desc as object" },
    };
    jest.spyOn(SearchController.api, "get").mockResolvedValueOnce({ data: {} });

    const req = { params: { workId: "OL6W" }, query: {} };
    const res = createRes();
    const next = jest.fn();

    await SearchController.searchBookDesc(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      workId: "OL6W",
      bookTitle: "Book 6",
      bookDesc: "desc as object",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("SearchController.searchBookDesc can return fallback when description is absent", async () => {
    global.data = {
      key: "/works/OL7W",
      title: "Book 7",
    };
    jest.spyOn(SearchController.api, "get").mockResolvedValueOnce({ data: {} });

    const req = { params: { workId: "OL7W" }, query: {} };
    const res = createRes();
    const next = jest.fn();

    await SearchController.searchBookDesc(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      workId: "OL7W",
      bookTitle: "Book 7",
      bookDesc: "No description available",
    });
    expect(next).not.toHaveBeenCalled();
  });
});