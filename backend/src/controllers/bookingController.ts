
import { Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";

import Event from "../models/Event";
import Booking from "../models/Booking";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

const bookingSchema = z
  .object({
    tickets: z.number().int().min(1, "At least one ticket must be booked"),
  })
  .strict();

type TransactionFailure = {
  success: false;
  status: number;
  message: string;
};

type TransactionSuccess = {
  success: true;
  bookingId: string;
};

type BookingTransactionResult =
  | TransactionSuccess
  | TransactionFailure;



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
  const userId = req.user.id;
  const session = await mongoose.startSession();

  try {
    const transactionResult =
      await session.withTransaction<BookingTransactionResult>(
        async () => {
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
              session,
            }
          );

          if (!event) {
            const existingEvent = await Event.findById(req.params.id)
              .session(session);

            if (!existingEvent) {
              return {
                success: false,
                status: 404,
                message: "Event not found",
              };
            }

            if (existingEvent.dateTime <= new Date()) {
              return {
                success: false,
                status: 400,
                message: "Cannot book tickets for a past event",
              };
            }

            return {
              success: false,
              status: 400,
              message: "Not enough seats available",
            };
          }

          const [createdBooking] = await Booking.create(
            [
              {
                user: userId,
                event: event._id,
                tickets,
                totalPrice: event.ticketPrice * tickets,
                bookedAt: new Date(),
                status: "confirmed",
              },
            ],
            { session }
          );

          return {
            success: true,
            bookingId: createdBooking._id.toString(),
          };
        }
      );

    if (!transactionResult) {
      res.status(500).json({
        status: "error",
        message: "Booking could not be completed",
      });
      return;
    }

    if (!transactionResult.success) {
      res.status(transactionResult.status).json({
        status: "error",
        message: transactionResult.message,
      });
      return;
    }

    const savedBooking = await Booking.findById(
      transactionResult.bookingId
    );

    res.status(201).json({
      status: "success",
      message: "Tickets booked successfully",
      data: { booking: savedBooking },
    });
  } finally {
    await session.endSession();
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

  const userId = req.user.id;
  const session = await mongoose.startSession();

  try {
    const transactionResult =
      await session.withTransaction<BookingTransactionResult>(
        async () => {
          const booking = await Booking.findById(req.params.id)
            .session(session);

          if (!booking) {
            return {
              success: false,
              status: 404,
              message: "Booking not found",
            };
          }

          if (booking.user.toString() !== userId) {
            return {
              success: false,
              status: 403,
              message: "You can only cancel your own bookings",
            };
          }

          if (booking.status !== "confirmed") {
            return {
              success: false,
              status: 400,
              message: "Booking has already been cancelled",
            };
          }

          const event = await Event.findById(booking.event)
            .session(session);

          if (!event) {
            return {
              success: false,
              status: 404,
              message: "Associated event not found",
            };
          }

          if (event.dateTime <= new Date()) {
            return {
              success: false,
              status: 400,
              message: "Cannot cancel booking after the event has started",
            };
          }

          // Change booking status only if it is still confirmed.
          const cancelledBooking = await Booking.findOneAndUpdate(
            {
              _id: booking._id,
              user: userId,
              status: "confirmed",
            },
            {
              $set: { status: "cancelled" },
            },
            {
              returnDocument: "after",
              session,
            }
          );

          if (!cancelledBooking) {
            return {
              success: false,
              status: 400,
              message: "Booking has already been cancelled",
            };
          }

          // Restore the seats within the same transaction.
          const updatedEvent = await Event.findByIdAndUpdate(
            event._id,
            {
              $inc: { seatsAvailable: booking.tickets },
            },
            {
              returnDocument: "after",
              session,
            }
          );

          // Throwing aborts the transaction and rolls back
          // the booking status update as well.
          if (!updatedEvent) {
            throw new Error(
              "Event could not be updated while cancelling booking"
            );
          }

          return {
            success: true,
            bookingId: cancelledBooking._id.toString(),
          };
        }
      );

    if (!transactionResult) {
      res.status(500).json({
        status: "error",
        message: "Booking cancellation could not be completed",
      });
      return;
    }

    if (!transactionResult.success) {
      res.status(transactionResult.status).json({
        status: "error",
        message: transactionResult.message,
      });
      return;
    }

    const savedBooking = await Booking.findById(
      transactionResult.bookingId
    );

    res.status(200).json({
      status: "success",
      message: "Booking cancelled successfully",
      data: { booking: savedBooking },
    });
  } finally {
    await session.endSession();
  }
};
