jest.mock("../helpers/jwt", () => ({
  verifyToken: jest.fn(),
}));

const authentication = require("../middlewares/authentication");
const errorHandler = require("../middlewares/errorHandler");
const { verifyToken } = require("../helpers/jwt");

function createRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };
}

describe("Middleware Unit Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("authentication middleware", () => {
    test("should forward Unauthorized when authorization header is missing", async () => {
      const req = { headers: {} };
      const res = {};
      const next = jest.fn();

      await authentication(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Unauthorized", message: "Invalid token" }),
      );
    });

    test("should forward Unauthorized for malformed auth header", async () => {
      const req = { headers: { authorization: "Token abc" } };
      const res = {};
      const next = jest.fn();

      await authentication(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Unauthorized", message: "Invalid token" }),
      );
    });

    test("should attach user and call next for valid token", async () => {
      verifyToken.mockResolvedValue({ id: 10, username: "aaron" });

      const req = { headers: { authorization: "Bearer valid-token" } };
      const res = {};
      const next = jest.fn();

      await authentication(req, res, next);

      expect(verifyToken).toHaveBeenCalledWith("valid-token");
      expect(req.user).toEqual({ id: 10, username: "aaron" });
      expect(next).toHaveBeenCalledWith();
    });

    test("should forward verifyToken errors", async () => {
      verifyToken.mockRejectedValue({ name: "JsonWebTokenError" });

      const req = { headers: { authorization: "Bearer broken-token" } };
      const res = {};
      const next = jest.fn();

      await authentication(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({ name: "JsonWebTokenError" }));
    });
  });

  describe("errorHandler middleware", () => {
    test("should handle SequelizeValidationError", async () => {
      const res = createRes();

      await errorHandler(
        { name: "SequelizeValidationError", errors: [{ message: "Field is required" }] },
        {},
        res,
        jest.fn(),
      );

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Field is required" });
    });

    test("should handle BadRequest", async () => {
      const res = createRes();

      await errorHandler({ name: "BadRequest", message: "Invalid input" }, {}, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid input" });
    });

    test("should handle JsonWebTokenError", async () => {
      const res = createRes();

      await errorHandler({ name: "JsonWebTokenError" }, {}, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid token" });
    });

    test("should handle Unauthorized", async () => {
      const res = createRes();

      await errorHandler({ name: "Unauthorized", message: "Invalid token" }, {}, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid token" });
    });

    test("should handle Forbidden", async () => {
      const res = createRes();

      await errorHandler({ name: "Forbidden", message: "Access denied" }, {}, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: "Access denied" });
    });

    test("should handle NotFound", async () => {
      const res = createRes();

      await errorHandler({ name: "NotFound", message: "Not found" }, {}, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Not found" });
    });

    test("should handle unknown errors as 500", async () => {
      const res = createRes();

      await errorHandler({ name: "AnyOtherError" }, {}, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Internal server error" });
    });
  });
});
