
process.env.JWT_SECRET = "test_jwt_secret_for_eventra_123456789";

import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../src/app";
import Event from "../../src/models/Event";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("PUT /api/events/:id", () => {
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
      eventCode: "UPD001",
      name: "Original Event",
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

  it("should allow admin to update an event", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Updated Tech Conference",
        ticketPrice: 1200,
      });

    expect(response.status).toBe(200);
    expect(response.body.data.event.name).toBe(
      "Updated Tech Conference"
    );
    expect(response.body.data.event.ticketPrice).toBe(1200);
  });

  it("should reject updates by normal users", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Unauthorized Update" });

    expect(response.status).toBe(403);
  });

  it("should reject updates without authentication", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .send({ name: "Unauthorized Update" });

    expect(response.status).toBe(401);
  });

  it("should return 404 when event does not exist", async () => {
    const response = await request(app)
      .put("/api/events/507f1f77bcf86cd799439011")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Updated Event" });

    expect(response.status).toBe(404);
  });

  it("should reject negative ticket prices", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ticketPrice: -100 });

    expect(response.status).toBe(400);
  });
});
