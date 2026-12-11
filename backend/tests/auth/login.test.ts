
process.env.JWT_SECRET = "test_jwt_secret_for_eventra_123456789";

import request from "supertest";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../src/app";
import User from "../../src/models/User";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("POST /api/auth/login", () => {
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  }, 30000);

  beforeEach(async () => {
    await User.deleteMany({});

    const passwordHash = await bcrypt.hash("StrongPass123!", 12);

    await User.create({
      name: "Masoom Raza",
      email: "masoom@example.com",
      passwordHash,
    });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should login successfully with valid credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "masoom@example.com",
        password: "StrongPass123!",
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.data.user.email).toBe("masoom@example.com");
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.passwordHash).toBeUndefined();
  });

  it("should reject an incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "masoom@example.com",
        password: "WrongPassword123!",
      });

    expect(response.status).toBe(401);
  });

  it("should reject an unregistered email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "unknown@example.com",
        password: "StrongPass123!",
      });

    expect(response.status).toBe(401);
  });

  it("should reject missing credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "masoom@example.com",
      });

    expect(response.status).toBe(400);
  });
});
