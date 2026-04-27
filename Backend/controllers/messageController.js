import Message from "../models/MessageModel.js";
import Group from "../models/groupModel.js";
import Notification from "../models/NotificationModel.js";
import Reaction from "../models/ReactionModel.js";

export const sendMessage = async (req, res) => {
  try {
    const { groupId, content, replyToId } = req.body;
    if (!groupId || (!content?.trim() && !req.file)) {
      return res.status(400).json({ error: "Content or file required" });
    }

    const group = await Group.findById(groupId).select("members name");
    if (!group) return res.status(404).json({ error: "Group not found" });

    const msgData = {
      sender: req.user._id,
      group: groupId,
      content: content?.trim() || "",
    };
    if (req.file) {
      msgData.fileUrl = `/uploads/${req.file.filename}`;
      msgData.originalFileName = req.file.originalname;
      const mime = req.file.mimetype;
      if (mime.startsWith("image/")) msgData.fileType = "image";
      else if (mime.startsWith("video/")) msgData.fileType = "video";
      else msgData.fileType = "document";
    }
    if (replyToId) msgData.replyTo = replyToId;

    const message = await Message.create(msgData);
    const populated = await Message.findById(message._id)
      .populate("sender", "name profileImage")
      .populate("replyTo", "content sender")
      .lean();

    // Update group lastActivity
    await Group.findByIdAndUpdate(groupId, { lastActivity: new Date() });

    // Emit via socket to group room
    req.io.to(`group:${groupId}`).emit("message:new", populated);

    // Create notifications for other group members
    const otherMembers = group.members.filter(
      (m) => m.toString() !== req.user._id.toString()
    );
    if (otherMembers.length > 0) {
      const notifs = otherMembers.map((uid) => ({
        recipient: uid,
        sender: req.user._id,
        type: "message",
        title: `New message in ${group.name}`,
        body: content?.trim()?.slice(0, 80) || "Shared a file",
        link: `/groups/${groupId}`,
        groupId,
      }));
      const created = await Notification.insertMany(notifs);
      // Emit notification to each member if online
      created.forEach((n) => {
        req.io.emit(`notification:${n.recipient}`, n);
      });
    }

    res.status(201).json(populated);
  } catch (err) {
    console.error("sendMessage error:", err);
    res.status(500).json({ error: "Failed to send message" });
  }
};

export const getGroupMessages = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const messages = await Message.find({
      group: req.params.groupId,
      deleted: { $ne: true },
    })
      .populate("sender", "name profileImage")
      .populate("replyTo", "content sender")
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Attach reactions
    const msgIds = messages.map((m) => m._id);
    const reactions = await Reaction.find({ message: { $in: msgIds } })
      .populate("user", "name")
      .lean();

    const reactionMap = {};
    reactions.forEach((r) => {
      const key = r.message.toString();
      if (!reactionMap[key]) reactionMap[key] = [];
      reactionMap[key].push(r);
    });

    const enriched = messages.map((m) => ({
      ...m,
      reactions: reactionMap[m._id.toString()] || [],
    }));

    res.json(enriched);
  } catch (err) {
    console.error("getGroupMessages error:", err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ error: "Message not found" });
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Not authorized" });
    }
    // Soft delete
    message.deleted = true;
    message.content = "";
    await message.save();

    req.io.to(`group:${message.group}`).emit("message:deleted", { messageId: req.params.id });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete" });
  }
};

export const editMessage = async (req, res) => {
  try {
    const { content } = req.body;
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ error: "Not found" });
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Not authorized" });
    }
    message.content = content.trim();
    message.edited = true;
    message.editedAt = new Date();
    await message.save();
    const updated = await Message.findById(message._id)
      .populate("sender", "name profileImage")
      .lean();
    req.io.to(`group:${message.group}`).emit("message:edited", updated);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to edit" });
  }
};

export const toggleReaction = async (req, res) => {
  try {
    const { emoji } = req.body;
    const messageId = req.params.id;
    const userId = req.user._id;

    const existing = await Reaction.findOne({ message: messageId, user: userId, emoji });
    if (existing) {
      await existing.deleteOne();
    } else {
      await Reaction.create({ message: messageId, user: userId, emoji });
    }

    const reactions = await Reaction.find({ message: messageId }).populate("user", "name").lean();
    const message = await Message.findById(messageId).select("group").lean();
    req.io.to(`group:${message.group}`).emit("message:reaction", { messageId, reactions });
    res.json({ reactions });
  } catch (err) {
    res.status(500).json({ error: "Failed to toggle reaction" });
  }
};

export const getDirectMessages = async (req, res) => {
  const userId = req.user._id;
  const otherId = req.params.userId;
  try {
    const messages = await Message.find({
      $or: [
        { sender: userId, recipient: otherId },
        { sender: otherId, recipient: userId },
      ],
      deleted: { $ne: true },
    })
      .sort({ createdAt: 1 })
      .populate("sender", "name profileImage")
      .lean();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch DMs" });
  }
};

export const sendDirectMessage = async (req, res) => {
  const { recipientId, content } = req.body;
  if (!recipientId || !content?.trim()) {
    return res.status(400).json({ error: "Recipient and content required" });
  }
  try {
    const message = await Message.create({
      sender: req.user._id,
      recipient: recipientId,
      content: content.trim(),
    });
    const populated = await Message.findById(message._id)
      .populate("sender", "name profileImage")
      .lean();

    // Emit to DM room
    const roomId = [req.user._id.toString(), recipientId].sort().join("-");
    req.io.to(`dm:${roomId}`).emit("dm:new", populated);

    // Notification
    const notif = await Notification.create({
      recipient: recipientId,
      sender: req.user._id,
      type: "message",
      title: `Message from ${req.user.name}`,
      body: content.trim().slice(0, 80),
      link: `/dm/${req.user._id}`,
    });
    req.io.emit(`notification:${recipientId}`, notif);

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: "Failed to send DM" });
  }
};

export const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    const conversations = await Message.aggregate([
      { $match: { $or: [{ sender: userId }, { recipient: userId }], recipient: { $exists: true, $ne: null } } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [{ $lt: ["$sender", "$recipient"] },
              { a: "$sender", b: "$recipient" },
              { a: "$recipient", b: "$sender" }]
          },
          lastMessage: { $first: "$$ROOT" },
        }
      },
      { $replaceRoot: { newRoot: "$lastMessage" } },
      { $lookup: { from: "users", localField: "sender", foreignField: "_id", as: "senderData" } },
      { $lookup: { from: "users", localField: "recipient", foreignField: "_id", as: "recipientData" } },
      { $unwind: { path: "$senderData", preserveNullAndEmpty: true } },
      { $unwind: { path: "$recipientData", preserveNullAndEmpty: true } },
      { $project: { content: 1, createdAt: 1, "senderData._id": 1, "senderData.name": 1, "senderData.profileImage": 1, "recipientData._id": 1, "recipientData.name": 1, "recipientData.profileImage": 1 } },
    ]);
    res.json(conversations);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch conversations" });
  }
};

// Search messages within a group
export const searchMessages = async (req, res) => {
  const { q, groupId } = req.query;
  if (!q || !groupId) return res.status(400).json({ error: "q and groupId required" });
  try {
    const messages = await Message.find({
      group: groupId,
      content: { $regex: q, $options: "i" },
      deleted: { $ne: true },
    })
      .populate("sender", "name")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Search failed" });
  }
};
