import mongoose from "mongoose";

const reactionSchema = new mongoose.Schema(
  {
    message: { type: mongoose.Schema.Types.ObjectId, ref: "Message", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    emoji: { type: String, required: true },
  },
  { timestamps: true }
);

// One reaction per user per emoji per message
reactionSchema.index({ message: 1, user: 1, emoji: 1 }, { unique: true });

export default mongoose.model("Reaction", reactionSchema);
