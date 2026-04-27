import express from "express";
import {
  sendMessage, getGroupMessages, deleteMessage, editMessage,
  toggleReaction, getDirectMessages, sendDirectMessage,
  getConversations, searchMessages,
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/search", protect, searchMessages);
router.get("/conversations", protect, getConversations);
router.get("/direct/:userId", protect, getDirectMessages);
router.post("/direct", protect, sendDirectMessage);
router.post("/", protect, upload.single("file"), sendMessage);
router.get("/:groupId", protect, getGroupMessages);
router.delete("/:id", protect, deleteMessage);
router.patch("/:id/edit", protect, editMessage);
router.post("/:id/react", protect, toggleReaction);

export default router;
