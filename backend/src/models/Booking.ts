
import mongoose, { Schema, Document } from "mongoose";

export type BookingStatus = "confirmed" | "cancelled";

export interface IBooking extends Document {
  user: mongoose.Types.ObjectId;
  event: mongoose.Types.ObjectId;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Booking user is required"],
    },
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Booking event is required"],
    },
    tickets: {
      type: Number,
      required: [true, "Ticket quantity is required"],
      min: [1, "At least one ticket must be booked"],
      validate: {
        validator: Number.isInteger,
        message: "Ticket quantity must be a whole number",
      },
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"],
      validate: {
        validator: Number.isFinite,
        message: "Total price must be a valid number",
      },
    },
    bookedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: ["confirmed", "cancelled"],
        message: "Booking status must be confirmed or cancelled",
      },
      default: "confirmed",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const Booking = mongoose.model<IBooking>("Booking", bookingSchema);

export default Booking;
