import { Router } from "express";
import {
    cancelBookingController,
  createBookingController,
  getMyBookingsController,
} from "./booking.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

const router = Router();

// Create Booking - Protected
router.post("/", authMiddleware, createBookingController);

router.get("/", authMiddleware, getMyBookingsController);

router.patch("/:id/cancel", authMiddleware, cancelBookingController);

export default router;
