process.env.JWT_SECRET = "test_jwt_secret_for_eventra_123456789";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../src/app";
import User from "../../src/models/User";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("POST /api/auth/register", () => {
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  }, 30000);

  afterEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should register a new user successfully", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Masoom Raza",
        email: "masoom@example.com",
        password: "StrongPass123!",
      });

    expect(response.status).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.data.user.email).toBe("masoom@example.com");
    expect(response.body.data.user.name).toBe("Masoom Raza");
    expect(response.body.data.user.role).toBe("user");
    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(response.body.data.token).toBeTruthy();

    const savedUser = await User.findOne({
      email: "masoom@example.com",
    }).select("+passwordHash");

    expect(savedUser).not.toBeNull();
    expect(savedUser!.passwordHash).not.toBe("StrongPass123!");
  });

  it("should reject registration when email already exists", async () => {
    const registrationData = {
      name: "Masoom Raza",
      email: "masoom@example.com",
      password: "StrongPass123!",
    };

    await request(app)
      .post("/api/auth/register")
      .send(registrationData);

    const response = await request(app)
      .post("/api/auth/register")
      .send(registrationData);

    expect(response.status).toBe(409);
  });

  it("should reject registration when required fields are missing", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        email: "masoom@example.com",
      });

    expect(response.status).toBe(400);
  });

  it("should reject an invalid email address", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Masoom Raza",
        email: "invalid-email",
        password: "StrongPass123!",
      });

    expect(response.status).toBe(400);
  });
});
