import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import Group from "../models/groupModel.js";
import Event from "../models/EventModel.js";
import Notification from "../models/NotificationModel.js";
import Message from "../models/MessageModel.js";

const router = express.Router();
router.use(protect);

router.get("/dashboard", async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const [groups, upcomingEvents, unreadNotifications, recentMessages] = await Promise.all([
      Group.find({ members: userId })
        .select("name avatar lastActivity members")
        .sort({ lastActivity: -1 })
        .limit(8)
        .lean(),
      Event.find({ user: userId, start: { $gte: now } })
        .sort({ start: 1 })
        .limit(3)
        .lean(),
      Notification.countDocuments({ recipient: userId, read: false }),
      Message.find({ group: { $in: (await Group.find({ members: userId }).select("_id")).map(g => g._id) } })
        .populate("sender", "name")
        .populate("group", "name")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.json({
      groupCount: groups.length,
      groups,
      upcomingEvents,
      unreadNotifications,
      recentMessages,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ error: "Failed to load dashboard" });
  }
});

export default router;
