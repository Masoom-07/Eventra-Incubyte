import mongoose, { Schema, Document } from "mongoose";

export const EVENT_CATEGORIES = [
  "concert",
  "conference",
  "sports",
  "theatre",
  "workshop",
  "exhibition",
  "other",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface IEvent extends Document {
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: EventCategory;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    eventCode: {
      type: String,
      required: [true, "Event code is required"],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, "Event code must contain at least 3 characters"],
      maxlength: [30, "Event code cannot exceed 30 characters"],
    },

    name: {
      type: String,
      required: [true, "Event name is required"],
      trim: true,
      minlength: [2, "Event name must contain at least 2 characters"],
      maxlength: [150, "Event name cannot exceed 150 characters"],
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [2000, "Event description cannot exceed 2000 characters"],
    },

    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
      minlength: [2, "Venue must contain at least 2 characters"],
      maxlength: [200, "Venue cannot exceed 200 characters"],
    },

    category: {
      type: String,
      required: [true, "Event category is required"],
      enum: {
        values: [...EVENT_CATEGORIES],
        message: "Invalid event category",
      },
    },

    dateTime: {
      type: Date,
      required: [true, "Event date and time are required"],
      validate: {
        validator: (value: Date) =>
          value instanceof Date && !Number.isNaN(value.getTime()),
        message: "Please provide a valid event date and time",
      },
    },

    ticketPrice: {
      type: Number,
      required: [true, "Ticket price is required"],
      min: [0, "Ticket price cannot be negative"],
      validate: {
        validator: Number.isFinite,
        message: "Ticket price must be a valid number",
      },
    },

    seatsAvailable: {
      type: Number,
      required: [true, "Available seats are required"],
      min: [0, "Available seats cannot be negative"],
      validate: {
        validator: (value: number) => Number.isInteger(value),
        message: "Available seats must be a whole number",
      },
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Event = mongoose.model<IEvent>("Event", eventSchema);

export default Event;
