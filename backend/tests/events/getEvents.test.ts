
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../src/app";
import Event from "../../src/models/Event";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("GET /api/events", () => {
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  }, 30000);

  beforeEach(async () => {
    await Event.deleteMany({});

    await Event.create([
      {
        eventCode: "EVT101",
        name: "Future Tech Conference",
        venue: "Delhi",
        category: "conference",
        dateTime: new Date(Date.now() + 86400000 * 10),
        ticketPrice: 500,
        seatsAvailable: 100,
      },
      {
        eventCode: "EVT102",
        name: "Future Music Concert",
        venue: "Noida",
        category: "concert",
        dateTime: new Date(Date.now() + 86400000 * 20),
        ticketPrice: 800,
        seatsAvailable: 50,
      },
      {
        eventCode: "EVT103",
        name: "Past Conference",
        venue: "Delhi",
        category: "conference",
        dateTime: new Date(Date.now() - 86400000 * 10),
        ticketPrice: 300,
        seatsAvailable: 20,
      },
    ]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("should return only upcoming events", async () => {
    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.data.events).toHaveLength(2);

    const eventCodes = response.body.data.events.map(
      (event: { eventCode: string }) => event.eventCode
    );

    expect(eventCodes).toContain("EVT101");
    expect(eventCodes).toContain("EVT102");
    expect(eventCodes).not.toContain("EVT103");
  });

  it("should return events ordered by date", async () => {
    const response = await request(app).get("/api/events");

    const events = response.body.data.events;

    expect(
      new Date(events[0].dateTime).getTime()
    ).toBeLessThan(
      new Date(events[1].dateTime).getTime()
    );
  });

  it("should return an empty array when no upcoming events exist", async () => {
    await Event.deleteMany({});

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.data.events).toEqual([]);
  });
});
