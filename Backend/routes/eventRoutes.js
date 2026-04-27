import express from "express";
import {
  getEvents, createEvent, getEventById,
  updateEvent, deleteEvent, getEventsByGroup, createGroupEvent,
} from "../controllers/eventController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ⚠️ Specific paths BEFORE /:id
router.get("/group/:groupId", protect, getEventsByGroup);
router.post("/group/:groupId", protect, createGroupEvent);

router.route("/")
  .get(protect, getEvents)
  .post(protect, createEvent);

router.route("/:id")
  .get(protect, getEventById)
  .put(protect, updateEvent)
  .delete(protect, deleteEvent);

export default router;
