
import Event from "../../src/models/Event";

describe("Event Model Validation", () => {
  const validEvent = {
    eventCode: "EVT-001",
    name: "Rock Concert",
    venue: "Delhi Stadium",
    category: "concert",
    dateTime: new Date("2027-06-15T18:00:00Z"),
    ticketPrice: 1500,
    seatsAvailable: 500,
  };

  it("should accept a valid event", async () => {
    const event = new Event(validEvent);

    await expect(event.validate()).resolves.toBeUndefined();
  });

  it("should require all mandatory fields", async () => {
    const event = new Event({});

    await expect(event.validate()).rejects.toThrow();

    const error = await event.validate().catch((err) => err);

    expect(error?.errors.eventCode).toBeDefined();
    expect(error?.errors.name).toBeDefined();
    expect(error?.errors.venue).toBeDefined();
    expect(error?.errors.category).toBeDefined();
    expect(error?.errors.dateTime).toBeDefined();
    expect(error?.errors.ticketPrice).toBeDefined();
    expect(error?.errors.seatsAvailable).toBeDefined();
  });

  it("should reject an invalid category", async () => {
    const event = new Event({
      ...validEvent,
      category: "invalid-category",
    });

    await expect(event.validate()).rejects.toThrow();
  });

  it("should reject a negative ticket price", async () => {
    const event = new Event({
      ...validEvent,
      ticketPrice: -100,
    });

    await expect(event.validate()).rejects.toThrow();
  });

  it("should reject negative available seats", async () => {
    const event = new Event({
      ...validEvent,
      seatsAvailable: -10,
    });

    await expect(event.validate()).rejects.toThrow();
  });

  it("should reject decimal available seats", async () => {
    const event = new Event({
      ...validEvent,
      seatsAvailable: 10.5,
    });

    await expect(event.validate()).rejects.toThrow();
  });

  it("should reject an invalid event date", async () => {
    const event = new Event({
      ...validEvent,
      dateTime: "not-a-valid-date",
    });

    await expect(event.validate()).rejects.toThrow();
  });

  it("should reject an empty event code", async () => {
    const event = new Event({
      ...validEvent,
      eventCode: "",
    });

    await expect(event.validate()).rejects.toThrow();
  });
});
