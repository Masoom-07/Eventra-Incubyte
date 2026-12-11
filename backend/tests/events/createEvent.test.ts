
process.env.JWT_SECRET = "test_jwt_secret_for_eventra_123456789";

import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../src/app";
import Event from "../../src/models/Event";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("POST /api/events", () => {
  let mongoServer: MongoMemoryServer;
  let adminToken: string;
  let userToken: string;

  const validEvent = {
    eventCode: "EVT001",
    name: "Tech Conference 2027",
    venue: "Delhi Convention Centre",
    category: "conference",
    dateTime: "2027-06-15T10:00:00.000Z",
    ticketPrice: 999,
    seatsAvailable: 200,
  };

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());

    adminToken = jwt.sign(
      { sub: "507f1f77bcf86cd799439011", role: "admin" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    userToken = jwt.sign(
      { sub: "507f1f77bcf86cd799439012", role: "user" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );
  }, 30000);

  afterEach(async () => {
    await Event.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should allow an admin to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.status).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.data.event.eventCode).toBe("EVT001");
    expect(response.body.data.event.name).toBe("Tech Conference 2027");
    expect(response.body.data.event.seatsAvailable).toBe(200);
  });

  it("should reject event creation by a normal user", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(validEvent);

    expect(response.status).toBe(403);
  });

  it("should reject event creation without authentication", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(validEvent);

    expect(response.status).toBe(401);
  });

  it("should reject an event with missing required fields", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Incomplete Event",
      });

    expect(response.status).toBe(400);
  });

  it("should reject an event with a negative ticket price", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        ticketPrice: -100,
      });

    expect(response.status).toBe(400);
  });

  it("should reject duplicate event codes", async () => {
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.status).toBe(409);
  });
});
