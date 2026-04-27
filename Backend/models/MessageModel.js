import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", index: true },
    content: { type: String },
    fileUrl: { type: String },
    originalFileName: { type: String },
    fileType: { type: String }, // image, video, document
    edited: { type: Boolean, default: false },
    editedAt: { type: Date },
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },
    read: { type: Boolean, default: false },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    pinnedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageSchema.index({ group: 1, createdAt: 1 });
messageSchema.index({ sender: 1, recipient: 1 });

export default mongoose.model("Message", messageSchema);
