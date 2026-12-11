
import express from "express";
import request from "supertest";
import {
  AuthenticatedRequest,
} from "../../src/middleware/authMiddleware";
import { authorizeRoles } from "../../src/middleware/authorizeRoles";

describe("Role Authorization Middleware", () => {
  const app = express();

  const setUser = (
    role: "user" | "admin"
  ): express.RequestHandler => {
    return (req, _res, next) => {
      (req as AuthenticatedRequest).user = {
        id: "507f1f77bcf86cd799439011",
        role,
      };
      next();
    };
  };

  app.get(
    "/admin",
    setUser("admin"),
    authorizeRoles("admin"),
    (_req, res) => {
      res.status(200).json({ message: "Admin access granted" });
    }
  );

  app.get(
    "/user",
    setUser("user"),
    authorizeRoles("admin"),
    (_req, res) => {
      res.status(200).json({ message: "Access granted" });
    }
  );

  app.get(
    "/unauthenticated",
    authorizeRoles("admin"),
    (_req, res) => {
      res.status(200).json({ message: "Access granted" });
    }
  );

  it("should allow administrators", async () => {
    const response = await request(app).get("/admin");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Admin access granted");
  });

  it("should reject normal users", async () => {
    const response = await request(app).get("/user");

    expect(response.status).toBe(403);
  });

  it("should reject requests without an authenticated user", async () => {
    const response = await request(app).get("/unauthenticated");

    expect(response.status).toBe(401);
  });
});
