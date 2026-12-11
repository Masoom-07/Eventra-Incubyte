
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../src/app";
import Event from "../../src/models/Event";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("GET /api/events/search", () => {
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  }, 30000);

  beforeEach(async () => {
    await Event.deleteMany({});

    await Event.create([
      {
        eventCode: "SRCH001",
        name: "Tech Conference",
        venue: "Delhi Convention Centre",
        category: "conference",
        dateTime: new Date("2027-06-15T10:00:00.000Z"),
        ticketPrice: 999,
        seatsAvailable: 100,
      },
      {
        eventCode: "SRCH002",
        name: "Music Festival",
        venue: "Noida Stadium",
        category: "concert",
        dateTime: new Date("2027-07-20T10:00:00.000Z"),
        ticketPrice: 1499,
        seatsAvailable: 200,
      },
      {
        eventCode: "SRCH003",
        name: "Sports Championship",
        venue: "Delhi Sports Complex",
        category: "sports",
        dateTime: new Date("2027-08-10T10:00:00.000Z"),
        ticketPrice: 499,
        seatsAvailable: 50,
      },
    ]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should search events by name", async () => {
    const response = await request(app)
      .get("/api/events/search?name=Tech");

    expect(response.status).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].name).toBe("Tech Conference");
  });

  it("should search events by venue", async () => {
    const response = await request(app)
      .get("/api/events/search?venue=Noida");

    expect(response.status).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].venue).toBe("Noida Stadium");
  });

  it("should filter events by category", async () => {
    const response = await request(app)
      .get("/api/events/search?category=concert");

    expect(response.status).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].category).toBe("concert");
  });

  it("should filter events by date range", async () => {
    const response = await request(app)
      .get("/api/events/search?startDate=2027-06-01&endDate=2027-07-31");

    expect(response.status).toBe(200);
    expect(response.body.data.events).toHaveLength(2);
  });

  it("should filter events by price range", async () => {
    const response = await request(app)
      .get("/api/events/search?minPrice=500&maxPrice=1200");

    expect(response.status).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].ticketPrice).toBe(999);
  });

  it("should combine multiple filters", async () => {
    const response = await request(app)
      .get("/api/events/search?category=conference&minPrice=500&maxPrice=1200");

    expect(response.status).toBe(200);
    expect(response.body.data.events).toHaveLength(1);
    expect(response.body.data.events[0].eventCode).toBe("SRCH001");
  });

  it("should return an empty array when no events match", async () => {
    const response = await request(app)
      .get("/api/events/search?name=Nonexistent");

    expect(response.status).toBe(200);
    expect(response.body.data.events).toEqual([]);
  });
});
