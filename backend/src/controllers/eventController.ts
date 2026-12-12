import mongoose from "mongoose";
import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import Event from "../models/Event";

const eventCategories = [
  "concert",
  "conference",
  "sports",
  "theatre",
  "workshop",
  "exhibition",
  "other",
] as const;

const createEventSchema = z.object({
  eventCode: z.string().trim().min(3).max(30),
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).optional().default(""),
  venue: z.string().trim().min(2).max(200),
  category: z.enum(eventCategories),
  dateTime: z.coerce.date(),
  ticketPrice: z.number().finite().min(0),
  seatsAvailable: z.number().int().min(0),
  isFeatured: z.boolean().optional().default(false),
});

export const createEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const validation = createEventSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Invalid event details",
      errors: validation.error.issues,
    });
    return;
  }

  try {
    const event = await Event.create({
      ...validation.data,
      eventCode: validation.data.eventCode.toUpperCase(),
    });

    res.status(201).json({
      status: "success",
      data: { event },
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        status: "error",
        message: "Event code already exists",
      });
      return;
    }

    next(error);
  }
};

export const getUpcomingEvents = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const events = await Event.find({
      dateTime: { $gt: new Date() },
    }).sort({ dateTime: 1 });

    res.status(200).json({
      status: "success",
      results: events.length,
      data: { events },
    });
  } catch (error) {
    next(error);
  }
};

export const searchEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const searchSchema = z
      .object({
        name: z.string().trim().optional(),
        venue: z.string().trim().optional(),
        category: z.enum(eventCategories).optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        minPrice: z.coerce.number().finite().min(0).optional(),
        maxPrice: z.coerce.number().finite().min(0).optional(),
      })
      .refine(
        (data) =>
          data.minPrice === undefined ||
          data.maxPrice === undefined ||
          data.minPrice <= data.maxPrice,
        {
          message: "Minimum price cannot exceed maximum price",
        },
      );

    const validation = searchSchema.safeParse(req.query);

    if (!validation.success) {
      res.status(400).json({
        status: "error",
        message: "Invalid search filters",
        errors: validation.error.issues,
      });
      return;
    }

    const filters = validation.data;

    const query: Record<string, unknown> = {
      dateTime: { $gt: new Date() },
    };

    if (filters.name) {
      query.name = {
        $regex: filters.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }

    if (filters.venue) {
      query.venue = {
        $regex: filters.venue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }

    if (filters.category) {
      query.category = filters.category;
    }

    const dateFilter: Record<string, Date> = {
      $gt: new Date(),
    };

    if (filters.startDate) {
      const startDate = new Date(filters.startDate);

      if (Number.isNaN(startDate.getTime())) {
        res.status(400).json({
          status: "error",
          message: "Invalid start date",
        });
        return;
      }

      dateFilter.$gte = startDate;
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);

      if (Number.isNaN(endDate.getTime())) {
        res.status(400).json({
          status: "error",
          message: "Invalid end date",
        });
        return;
      }

      if (/^\d{4}-\d{2}-\d{2}$/.test(filters.endDate)) {
        endDate.setUTCHours(23, 59, 59, 999);
      }

      dateFilter.$lte = endDate;
    }

    if (
      filters.startDate &&
      filters.endDate &&
      new Date(filters.startDate) > new Date(filters.endDate)
    ) {
      res.status(400).json({
        status: "error",
        message: "Start date cannot be after end date",
      });
      return;
    }

    query.dateTime = dateFilter;

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};

      if (filters.minPrice !== undefined) {
        priceFilter.$gte = filters.minPrice;
      }

      if (filters.maxPrice !== undefined) {
        priceFilter.$lte = filters.maxPrice;
      }

      query.ticketPrice = priceFilter;
    }

    const events = await Event.find(query).sort({ dateTime: 1 });

    res.status(200).json({
      status: "success",
      results: events.length,
      data: { events },
    });
  } catch (error) {
    next(error);
  }
};

const updateEventSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .min(3)
      .max(30)
      .transform((value) => value.toUpperCase())
      .optional(),
    name: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().max(2000).optional(),
    venue: z.string().trim().min(2).max(200).optional(),
    category: z.enum(eventCategories).optional(),
    dateTime: z.coerce.date().optional(),
    ticketPrice: z.number().finite().min(0).optional(),
    seatsAvailable: z.number().int().min(0).optional(),
    isFeatured: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({
      status: "error",
      message: "Invalid event ID",
    });
    return;
  }

  const validation = updateEventSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Invalid event update details",
      errors: validation.error.issues,
    });
    return;
  }

  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      validation.data,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!event) {
      res.status(404).json({
        status: "error",
        message: "Event not found",
      });
      return;
    }

    res.status(200).json({
      status: "success",
      data: { event },
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        status: "error",
        message: "Event code already exists",
      });
      return;
    }

    next(error);
  }
};

export const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({
      status: "error",
      message: "Invalid event ID",
    });
    return;
  }

  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      res.status(404).json({
        status: "error",
        message: "Event not found",
      });
      return;
    }

    res.status(200).json({
      status: "success",
      message: "Event deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const addSeatsSchema = z
  .object({
    seats: z.number().int().positive(),
  })
  .strict();

export const addSeats = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({
      status: "error",
      message: "Invalid event ID",
    });
    return;
  }

  const validation = addSeatsSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      status: "error",
      message: "Seats must be a positive whole number",
      errors: validation.error.issues,
    });
    return;
  }

  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          seatsAvailable: validation.data.seats,
        },
      },
      {
        returnDocument: "after",
      },
    );

    if (!event) {
      res.status(404).json({
        status: "error",
        message: "Event not found",
      });
      return;
    }

    res.status(200).json({
      status: "success",
      message: "Seats added successfully",
      data: { event },
    });
  } catch (error) {
    next(error);
  }
};
