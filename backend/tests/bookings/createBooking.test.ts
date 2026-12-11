
process.env.JWT_SECRET = "test_jwt_secret_for_eventra_123456789";

import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../src/app";
import User from "../../src/models/User";
import Event from "../../src/models/Event";
import Booking from "../../src/models/Booking";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("POST /api/events/:id/book", () => {
  let mongoServer: MongoMemoryServer;
  let userId: mongoose.Types.ObjectId;
  let eventId: mongoose.Types.ObjectId;
  let token: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  }, 30000);

  beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});

    const user = await User.create({
      name: "Test User",
      email: "booking@test.com",
      passwordHash: "hashed-password",
      role: "user",
    });

    userId = user._id as mongoose.Types.ObjectId;

    token = jwt.sign(
      { sub: userId.toString(), role: "user" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    const event = await Event.create({
      eventCode: "BOOK101",
      name: "Test Concert",
      venue: "Delhi",
      category: "concert",
      dateTime: new Date(Date.now() + 86400000),
      ticketPrice: 500,
      seatsAvailable: 10,
    });

    eventId = event._id as mongoose.Types.ObjectId;
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should book tickets successfully", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.data.booking.tickets).toBe(2);
    expect(response.body.data.booking.totalPrice).toBe(1000);
    expect(response.body.data.booking.status).toBe("confirmed");

    const updatedEvent = await Event.findById(eventId);
    expect(updatedEvent?.seatsAvailable).toBe(8);
  });

  it("should reject booking without authentication", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .send({ tickets: 2 });

    expect(response.status).toBe(401);
  });

  it("should reject zero tickets", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 0 });

    expect(response.status).toBe(400);
  });

  it("should reject booking more tickets than available", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 11 });

    expect(response.status).toBe(400);

    const updatedEvent = await Event.findById(eventId);
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });

  it("should reject booking for a past event", async () => {
    await Event.findByIdAndUpdate(eventId, {
      dateTime: new Date(Date.now() - 86400000),
    });

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
  });

  it("should reject an invalid event ID", async () => {
    const response = await request(app)
      .post("/api/events/invalid-id/book")
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
  });

  it("should reject a booking for a non-existent event", async () => {
    const response = await request(app)
      .post(`/api/events/${new mongoose.Types.ObjectId()}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(404);
  });
});
