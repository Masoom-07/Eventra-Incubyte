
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

describe("GET /api/bookings/me", () => {
  let mongoServer: MongoMemoryServer;
  let userToken: string;
  let otherUserToken: string;
  let userId: mongoose.Types.ObjectId;
  let eventId: mongoose.Types.ObjectId;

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
      email: "user@test.com",
      passwordHash: "hashed-password",
      role: "user",
    });

    const otherUser = await User.create({
      name: "Other User",
      email: "other@test.com",
      passwordHash: "hashed-password",
      role: "user",
    });

    userId = user._id as mongoose.Types.ObjectId;

    userToken = jwt.sign(
      { sub: userId.toString(), role: "user" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    otherUserToken = jwt.sign(
      { sub: otherUser._id.toString(), role: "user" },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    const event = await Event.create({
      eventCode: "HIST101",
      name: "History Test Concert",
      venue: "Delhi",
      category: "concert",
      dateTime: new Date(Date.now() + 86400000),
      ticketPrice: 500,
      seatsAvailable: 20,
    });

    eventId = event._id as mongoose.Types.ObjectId;

    await Booking.create([
      {
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000,
        status: "confirmed",
      },
      {
        user: otherUser._id,
        event: eventId,
        tickets: 1,
        totalPrice: 500,
        status: "confirmed",
      },
    ]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should return only the authenticated user's bookings", async () => {
    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.bookings).toHaveLength(1);
    expect(response.body.data.bookings[0].tickets).toBe(2);
    expect(response.body.data.bookings[0].totalPrice).toBe(1000);
  });

  it("should reject requests without authentication", async () => {
    const response = await request(app).get("/api/bookings/me");

    expect(response.status).toBe(401);
  });

  it("should not return another user's bookings", async () => {
    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${otherUserToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.bookings).toHaveLength(1);
    expect(response.body.data.bookings[0].tickets).toBe(1);
  });

  it("should return an empty array when the user has no bookings", async () => {
    await Booking.deleteMany({ user: userId });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.bookings).toEqual([]);
  });
});
