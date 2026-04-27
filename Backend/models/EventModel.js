import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
    color: { type: String, default: "#4f46e5" },
  },
  { timestamps: true }
);

eventSchema.index({ user: 1, start: 1 });
eventSchema.index({ groupId: 1, start: 1 });

export default mongoose.model("Event", eventSchema);
