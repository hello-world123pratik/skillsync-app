import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, trim: true },
    bio: { type: String, trim: true, maxlength: 300 },
    education: { type: String, trim: true },
    experience: { type: String, trim: true },
    skills: { type: [String], default: [] },
    interests: { type: [String], default: [] },
    profileImage: { type: String },
    resume: { type: String },
    location: { type: String, trim: true },
    website: { type: String, trim: true },
    github: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    groups: [{ type: mongoose.Schema.Types.ObjectId, ref: "Group" }],
    lastSeen: { type: Date, default: Date.now },
    onboardingComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.index({ name: "text", skills: "text" });

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
