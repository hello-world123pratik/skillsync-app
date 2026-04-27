import express from "express";
import { getProfile, updateProfile, getUserProfileById } from "../controllers/profileController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadFields } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", protect, getProfile);
router.put("/", protect, uploadFields, updateProfile);
router.get("/:userId", protect, getUserProfileById);

export default router;
