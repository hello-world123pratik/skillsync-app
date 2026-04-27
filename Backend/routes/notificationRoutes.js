import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import Notification from "../models/NotificationModel.js";

const router = express.Router();
router.use(protect);

// GET /api/notifications — get latest 30
router.get("/", async (req, res) => {
  try {
    const notifs = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate("sender", "name profileImage")
      .lean();
    res.json(notifs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// GET unread count
router.get("/unread-count", async (req, res) => {
  try {
    const count = await Notification.countDocuments({ recipient: req.user._id, read: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: "Failed" });
  }
});

// PATCH mark all read
router.patch("/read-all", async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true });
    res.json({ message: "All marked read" });
  } catch (err) {
    res.status(500).json({ error: "Failed" });
  }
});

// PATCH mark one read
router.patch("/:id/read", async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { read: true }
    );
    res.json({ message: "Marked read" });
  } catch (err) {
    res.status(500).json({ error: "Failed" });
  }
});

// DELETE all
router.delete("/all", async (req, res) => {
  try {
    await Notification.deleteMany({ recipient: req.user._id });
    res.json({ message: "Cleared" });
  } catch (err) {
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
