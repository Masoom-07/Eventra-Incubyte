
import mongoose from "mongoose";
import Booking from "../../src/models/Booking";

describe("Booking Model", () => {
  const validBooking = {
    user: new mongoose.Types.ObjectId(),
    event: new mongoose.Types.ObjectId(),
    tickets: 2,
    totalPrice: 1000,
    bookedAt: new Date(),
    status: "confirmed",
  };

  it("should create a valid booking", () => {
    const booking = new Booking(validBooking);
    expect(booking.validateSync()).toBeUndefined();
  });

  it("should require a user", () => {
    const booking = new Booking({
      ...validBooking,
      user: undefined,
    });
    expect(booking.validateSync()?.errors.user).toBeDefined();
  });

  it("should require an event", () => {
    const booking = new Booking({
      ...validBooking,
      event: undefined,
    });
    expect(booking.validateSync()?.errors.event).toBeDefined();
  });

  it("should reject tickets less than 1", () => {
    const booking = new Booking({
      ...validBooking,
      tickets: 0,
    });
    expect(booking.validateSync()?.errors.tickets).toBeDefined();
  });

  it("should reject non-integer ticket quantities", () => {
    const booking = new Booking({
      ...validBooking,
      tickets: 1.5,
    });
    expect(booking.validateSync()?.errors.tickets).toBeDefined();
  });

  it("should reject negative total price", () => {
    const booking = new Booking({
      ...validBooking,
      totalPrice: -100,
    });
    expect(booking.validateSync()?.errors.totalPrice).toBeDefined();
  });

  it("should allow only confirmed or cancelled status", () => {
    const booking = new Booking({
      ...validBooking,
      status: "pending",
    });
    expect(booking.validateSync()?.errors.status).toBeDefined();
  });
});
