
process.env.JWT_SECRET = "test_jwt_secret_for_eventra_123456789";

import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import app from "../../src/app";
import User from "../../src/models/User";
import Event from "../../src/models/Event";
import Booking from "../../src/models/Booking";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("POST /api/bookings/:id/cancel", () => {
  let mongoServer: MongoMemoryReplSet;
  let userToken: string;
  let otherUserToken: string;
  let bookingId: mongoose.Types.ObjectId;
  let eventId: mongoose.Types.ObjectId;

 beforeAll(async () => {
  mongoServer = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
    },
  });

  await connectDatabase(mongoServer.getUri());
}, 60000);

  beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});

    const user = await User.create({
      name: "Test User",
      email: "cancel@test.com",
      passwordHash: "hashed-password",
      role: "user",
    });

    const otherUser = await User.create({
      name: "Other User",
      email: "other-cancel@test.com",
      passwordHash: "hashed-password",
      role: "user",
    });

    userToken = jwt.sign(
      { sub: user._id.toString(), role: "user" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    otherUserToken = jwt.sign(
      { sub: otherUser._id.toString(), role: "user" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    const event = await Event.create({
      eventCode: "CANCEL101",
      name: "Cancellation Test Concert",
      venue: "Delhi",
      category: "concert",
      dateTime: new Date(Date.now() + 86400000),
      ticketPrice: 500,
      seatsAvailable: 8,
    });

    eventId = event._id as mongoose.Types.ObjectId;

    const booking = await Booking.create({
      user: user._id,
      event: eventId,
      tickets: 2,
      totalPrice: 1000,
      status: "confirmed",
    });

    bookingId = booking._id as mongoose.Types.ObjectId;
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should cancel the user's own booking and restore seats", async () => {
    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.booking.status).toBe("cancelled");

    const updatedEvent = await Event.findById(eventId);
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });

  it("should reject cancellation without authentication", async () => {
    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`);

    expect(response.status).toBe(401);
  });

  it("should reject cancellation by another user", async () => {
    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${otherUserToken}`);

    expect(response.status).toBe(403);

    const booking = await Booking.findById(bookingId);
    expect(booking?.status).toBe("confirmed");
  });

  it("should reject cancellation if the event has already started", async () => {
    await Event.findByIdAndUpdate(eventId, {
      dateTime: new Date(Date.now() - 86400000),
    });

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);

    const booking = await Booking.findById(bookingId);
    expect(booking?.status).toBe("confirmed");
  });

  it("should reject cancellation of an already cancelled booking", async () => {
    await Booking.findByIdAndUpdate(bookingId, {
      status: "cancelled",
    });

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);

    const updatedEvent = await Event.findById(eventId);
    expect(updatedEvent?.seatsAvailable).toBe(8);
  });

  it("should reject an invalid booking ID", async () => {
    const response = await request(app)
      .post("/api/bookings/invalid-id/cancel")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });

  it("should return 404 for a non-existent booking", async () => {
    const response = await request(app)
      .post(`/api/bookings/${new mongoose.Types.ObjectId()}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(404);
  });
});
