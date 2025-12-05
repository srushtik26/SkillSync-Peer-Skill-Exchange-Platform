import { validationResult } from "express-validator";
import User from "../models/User.js";
import Skill from "../models/Skill.js";

export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate("skillsOffered")
    .populate("skillsWant")
    .populate({
      path: "matches",
      populate: [{ path: "partner" }, { path: "skillOffered" }, { path: "skillWanted" }],
    });
  res.json(user);
};

export const updateMe = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const allowedFields = ["name", "bio", "city", "availability", "skillsOffered", "skillsWant", "status"];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (req.file) {
    updates.profilePicture = `/uploads/${req.file.filename}`;
  }

  // Update lastSeen when status changes
  if (updates.status) {
    updates.lastSeen = new Date();
  }

  if (updates.skillsOffered) {
    updates.skillsOffered = await Skill.find({ _id: { $in: updates.skillsOffered } }).select("_id");
  }
  if (updates.skillsWant) {
    updates.skillsWant = await Skill.find({ _id: { $in: updates.skillsWant } }).select("_id");
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
  })
    .populate("skillsOffered")
    .populate("skillsWant");

  res.json(user);
};

