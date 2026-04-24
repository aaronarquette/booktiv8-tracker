const { hashPassword, hashPasswordSync, comparePassword } = require("../helpers/bcrypt");
const { generateToken, verifyToken } = require("../helpers/jwt");

describe("Helpers Unit Tests", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret";
  });

  test("hashPassword + comparePassword should validate matching password", async () => {
    const raw = "secret123";
    const hashed = await hashPassword(raw);

    expect(hashed).not.toBe(raw);
    await expect(comparePassword(raw, hashed)).resolves.toBe(true);
  });

  test("hashPasswordSync + comparePassword should validate matching and non-matching password", async () => {
    const raw = "sync-secret";
    const hashed = await hashPasswordSync(raw);

    expect(hashed).not.toBe(raw);
    await expect(comparePassword(raw, hashed)).resolves.toBe(true);
    await expect(comparePassword("wrong", hashed)).resolves.toBe(false);
  });

  test("generateToken + verifyToken should round-trip payload", async () => {
    const payload = { id: 1, username: "aaron", email: "aaron@mail.com" };

    const token = await generateToken(payload);
    const decoded = await verifyToken(token);

    expect(typeof token).toBe("string");
    expect(decoded).toEqual(expect.objectContaining(payload));
  });

  test("verifyToken should reject invalid token", async () => {
    await expect(verifyToken("invalid.token.value")).rejects.toBeTruthy();
  });
});
