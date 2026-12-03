import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/role.middleware";
import {
  createEventController,
  deleteEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
} from "./event.controller";

const router = Router();

// get all events - public
router.get("/", getAllEventsController);

// Get Single Event - Public
router.get("/:id", getEventByIdController);

// get patch route
router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  updateEventController,
);


router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  deleteEventController
);


// create event - organizer only
router.post(
  "/",
  authMiddleware,
  authorizeRoles("organizer"),
  createEventController,
);

export default router;
