import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { createServer } from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import groupRoutes from "./routes/groupRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import dashRoutes from "./routes/dashboard.js";
import userRoutes from "./routes/userRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

connectDB();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Attach io to every request so controllers can emit
app.use((req, res, next) => { req.io = io; next(); });

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api", dashRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);

app.get("/", (req, res) => res.json({ status: "ok", message: "SkillSync API v2" }));

app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

// ── Socket.io ────────────────────────────────────────────────
// Track online users: userId -> socketId
const onlineUsers = new Map();

io.on("connection", (socket) => {
  // Register user as online
  socket.on("user:online", (userId) => {
    if (userId) {
      onlineUsers.set(userId, socket.id);
      io.emit("presence:update", { userId, status: "online" });
    }
  });

  // Join group room
  socket.on("group:join", (groupId) => {
    socket.join(`group:${groupId}`);
  });

  // Leave group room
  socket.on("group:leave", (groupId) => {
    socket.leave(`group:${groupId}`);
  });

  // Typing indicator
  socket.on("typing:start", ({ groupId, userName }) => {
    socket.to(`group:${groupId}`).emit("typing:update", { userName, typing: true });
  });
  socket.on("typing:stop", ({ groupId }) => {
    socket.to(`group:${groupId}`).emit("typing:update", { typing: false });
  });

  // DM room
  socket.on("dm:join", (roomId) => {
    socket.join(`dm:${roomId}`);
  });

  socket.on("disconnect", () => {
    for (const [userId, sid] of onlineUsers.entries()) {
      if (sid === socket.id) {
        onlineUsers.delete(userId);
        io.emit("presence:update", { userId, status: "offline" });
        break;
      }
    }
  });
});

export { io };

httpServer.listen(PORT, () =>
  console.log(`✅ SkillSync server running on http://localhost:${PORT}`)
);
