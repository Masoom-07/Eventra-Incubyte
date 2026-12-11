
import { Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import Event from "../models/Event";
import Booking from "../models/Booking";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

const bookingSchema = z.object({
  tickets: z.number().int().min(1, "At least one ticket must be booked"),
}).strict();

export const createBooking = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const validation = bookingSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Invalid booking details",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({
      status: "error",
      message: "Invalid event ID",
    });
    return;
  }

  if (!req.user) {
    res.status(401).json({
      status: "error",
      message: "Authentication required",
    });
    return;
  }

  const { tickets } = validation.data;

  const event = await Event.findOneAndUpdate(
    {
      _id: req.params.id,
      dateTime: { $gt: new Date() },
      seatsAvailable: { $gte: tickets },
    },
    {
      $inc: { seatsAvailable: -tickets },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!event) {
    const existingEvent = await Event.findById(req.params.id);

    if (!existingEvent) {
      res.status(404).json({
        status: "error",
        message: "Event not found",
      });
      return;
    }

    if (existingEvent.dateTime <= new Date()) {
      res.status(400).json({
        status: "error",
        message: "Cannot book tickets for a past event",
      });
      return;
    }

    res.status(400).json({
      status: "error",
      message: "Not enough seats available",
    });
    return;
  }

  try {
    const booking = await Booking.create({
      user: req.user.id,
      event: event._id,
      tickets,
      totalPrice: event.ticketPrice * tickets,
      bookedAt: new Date(),
      status: "confirmed",
    });

    res.status(201).json({
      status: "success",
      message: "Tickets booked successfully",
      data: { booking },
    });
  } catch (error) {
   
    await Event.findByIdAndUpdate(event._id, {
      $inc: { seatsAvailable: tickets },
    });

    throw error;
  }
};


export const getMyBookings = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      status: "error",
      message: "Authentication required",
    });
    return;
  }

  const bookings = await Booking.find({
    user: req.user.id,
  })
    .populate("event")
    .sort({ bookedAt: -1 });

  res.status(200).json({
    status: "success",
    results: bookings.length,
    data: { bookings },
  });
};


export const cancelBooking = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      status: "error",
      message: "Authentication required",
    });
    return;
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({
      status: "error",
      message: "Invalid booking ID",
    });
    return;
  }

  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404).json({
      status: "error",
      message: "Booking not found",
    });
    return;
  }

  if (booking.user.toString() !== req.user.id) {
    res.status(403).json({
      status: "error",
      message: "You can only cancel your own bookings",
    });
    return;
  }

  if (booking.status !== "confirmed") {
    res.status(400).json({
      status: "error",
      message: "Booking has already been cancelled",
    });
    return;
  }

  const event = await Event.findById(booking.event);

  if (!event) {
    res.status(404).json({
      status: "error",
      message: "Associated event not found",
    });
    return;
  }

  if (event.dateTime <= new Date()) {
    res.status(400).json({
      status: "error",
      message: "Cannot cancel booking after the event has started",
    });
    return;
  }

  
  const cancelledBooking = await Booking.findOneAndUpdate(
    {
      _id: booking._id,
      user: req.user.id,
      status: "confirmed",
    },
    {
      $set: { status: "cancelled" },
    },
    {
      returnDocument: "after",
    }
  );

  if (!cancelledBooking) {
    res.status(400).json({
      status: "error",
      message: "Booking has already been cancelled",
    });
    return;
  }

  try {
    await Event.findByIdAndUpdate(event._id, {
      $inc: { seatsAvailable: booking.tickets },
    });
  } catch (error) {
   
    await Booking.findOneAndUpdate(
      { _id: booking._id, status: "cancelled" },
      { $set: { status: "confirmed" } }
    );
    throw error;
  }

  res.status(200).json({
    status: "success",
    message: "Booking cancelled successfully",
    data: { booking: cancelledBooking },
  });
};
