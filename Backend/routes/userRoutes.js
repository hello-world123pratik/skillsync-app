import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import User from "../models/User.js";

const router = express.Router();

// GET all users (exclude self), supports ?search=
router.get("/", protect, async (req, res) => {
  try {
    const { search } = req.query;
    const query = { _id: { $ne: req.user._id } };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { skills: { $elemMatch: { $regex: search, $options: "i" } } },
      ];
    }
    const users = await User.find(query)
      .select("name email profileImage skills bio lastSeen")
      .sort({ lastSeen: -1 })
      .limit(50);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// GET single user profile
router.get("/:id", protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password -email");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: "Invalid ID" });
  }
});

export default router;
