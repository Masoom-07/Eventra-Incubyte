
process.env.JWT_SECRET = "test_jwt_secret_for_eventra_123456789";

import express from "express";
import request from "supertest";
import jwt from "jsonwebtoken";
import { authenticate } from "../../src/middleware/authMiddleware";

describe("Authentication Middleware", () => {
  const app = express();

  app.get("/protected", authenticate, (_req, res) => {
    res.status(200).json({ status: "success" });
  });

  it("should allow requests with a valid JWT", async () => {
    const token = jwt.sign(
      { sub: "507f1f77bcf86cd799439011", role: "user" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
  });

  it("should reject requests without a token", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
  });

  it("should reject an invalid token", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("should reject an expired token", async () => {
    const token = jwt.sign(
      { sub: "507f1f77bcf86cd799439011", role: "user" },
      process.env.JWT_SECRET!,
      { expiresIn: -1 }
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(401);
  });
});
