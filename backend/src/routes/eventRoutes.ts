import { Router } from "express";
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} from "../controllers/eventController";
import { createBooking } from "../controllers/bookingController";

import { authenticate } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/authorizeRoles";

const router = Router();
router.get("/search", searchEvents);
router.get("/", getUpcomingEvents);

router.post("/", authenticate, authorizeRoles("admin"), createEvent);
router.put("/:id", authenticate, authorizeRoles("admin"), updateEvent);
router.delete("/:id", authenticate, authorizeRoles("admin"), deleteEvent);
router.post("/:id/add-seats", authenticate, authorizeRoles("admin"), addSeats);
router.post("/:id/book", authenticate, createBooking);
export default router;
