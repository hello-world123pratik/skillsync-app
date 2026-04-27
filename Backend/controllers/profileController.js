import User from "../models/User.js";
import path from "path";

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const fields = ["name", "email", "phone", "bio", "education", "experience", "location", "website", "github", "linkedin"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) user[f] = req.body[f].trim();
    });

    // Skills & interests: comma-separated string → array
    if (req.body.skills !== undefined) {
      user.skills = req.body.skills
        ? req.body.skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
    }
    if (req.body.interests !== undefined) {
      user.interests = req.body.interests
        ? req.body.interests.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
    }

    if (req.body.onboardingComplete === "true") {
      user.onboardingComplete = true;
    }

    // Handle uploaded files (via uploadFields middleware)
    if (req.files?.profileImage?.[0]) {
      const file = req.files.profileImage[0];
      const subdir = file.destination.includes("avatars") ? "avatars" : "files";
      user.profileImage = `/uploads/${subdir}/${file.filename}`;
    }
    if (req.files?.resume?.[0]) {
      const file = req.files.resume[0];
      user.resume = `/uploads/avatars/${file.filename}`;
    }

    await user.save();
    const updated = await User.findById(user._id).select("-password");
    res.json(updated);
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};

export const getUserProfileById = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select(
      "name profileImage bio skills interests education experience location website github linkedin createdAt lastSeen"
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: "Invalid user ID" });
  }
};
