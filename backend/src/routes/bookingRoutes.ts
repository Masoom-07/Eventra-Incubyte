
import { Router } from "express";
import { getMyBookings, cancelBooking, } from "../controllers/bookingController";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

router.get("/me", authenticate, getMyBookings);
router.post("/:id/cancel", authenticate, cancelBooking);

export default router;
