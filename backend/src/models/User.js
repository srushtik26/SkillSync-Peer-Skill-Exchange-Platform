import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    bio: { type: String, default: "" },
    city: { type: String, default: "" },
    availability: { type: String, default: "" },
    profilePicture: { type: String, default: "" },
    skillsOffered: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
    skillsWant: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
    matches: [{ type: mongoose.Schema.Types.ObjectId, ref: "Match" }],
    status: { 
      type: String, 
      enum: ["available", "busy", "offline"], 
      default: "offline" 
    },
    lastSeen: { type: Date, default: Date.now },
    verifiedSkills: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
    averageRating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;

