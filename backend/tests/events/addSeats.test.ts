
process.env.JWT_SECRET = "test_jwt_secret_for_eventra_123456789";

import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../src/app";
import Event from "../../src/models/Event";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("POST /api/events/:id/add-seats", () => {
  let mongoServer: MongoMemoryServer;
  let adminToken: string;
  let userToken: string;
  let eventId: string;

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

  beforeEach(async () => {
    await Event.deleteMany({});

    const event = await Event.create({
      eventCode: "SEAT001",
      name: "Tech Conference",
      venue: "Delhi",
      category: "conference",
      dateTime: new Date("2027-06-15T10:00:00.000Z"),
      ticketPrice: 500,
      seatsAvailable: 100,
    });

    eventId = event._id.toString();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should allow an admin to add seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.data.event.seatsAvailable).toBe(150);
  });

  it("should reject adding seats by normal users", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(403);
  });

  it("should reject requests without authentication", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .send({ seats: 50 });

    expect(response.status).toBe(401);
  });

  it("should reject zero seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 0 });

    expect(response.status).toBe(400);
  });

  it("should reject negative seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: -10 });

    expect(response.status).toBe(400);
  });

  it("should reject decimal seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 10.5 });

    expect(response.status).toBe(400);
  });

  it("should return 404 for a nonexistent event", async () => {
    const response = await request(app)
      .post("/api/events/507f1f77bcf86cd799439011/add-seats")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(404);
  });
});
