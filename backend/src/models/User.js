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
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;

