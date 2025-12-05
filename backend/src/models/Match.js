import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    partner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    skillOffered: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true },
    skillWanted: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true },
    status: { type: String, enum: ["pending", "connected"], default: "connected" },
  },
  { timestamps: true }
);

const Match = mongoose.model("Match", matchSchema);
export default Match;

