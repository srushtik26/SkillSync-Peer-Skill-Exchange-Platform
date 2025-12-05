import { validationResult } from "express-validator";
import Match from "../models/Match.js";
import User from "../models/User.js";
import { createNotification } from "./notificationController.js";

export const createMatch = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { offerSkillId, wantSkillId } = req.body;
  try {
    // find potential partner
    const partner = await User.findOne({
      _id: { $ne: req.user._id },
      skillsOffered: wantSkillId,
      skillsWant: offerSkillId,
    });

    if (!partner) {
      return res.status(404).json({ message: "No matching partners found yet." });
    }

    const alreadyMatched = await Match.findOne({
      requester: req.user._id,
      partner: partner._id,
      skillOffered: offerSkillId,
      skillWanted: wantSkillId,
    });
    if (alreadyMatched) {
      return res.status(200).json(alreadyMatched);
    }

    const match = await Match.create({
      requester: req.user._id,
      partner: partner._id,
      skillOffered: offerSkillId,
      skillWanted: wantSkillId,
    });

    await User.findByIdAndUpdate(req.user._id, { $addToSet: { matches: match._id } });
    await User.findByIdAndUpdate(partner._id, { $addToSet: { matches: match._id } });

    // Create notifications for both users
    await createNotification(
      partner._id,
      "match",
      "New Match Found!",
      `You've been matched with ${req.user.name} for skill exchange!`,
      req.user._id,
      match._id
    );

    const populated = await match.populate(["partner", "skillOffered", "skillWanted"]);
    res.status(201).json(populated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listMatches = async (req, res) => {
  const matches = await Match.find({
    $or: [{ requester: req.user._id }, { partner: req.user._id }],
  })
    .populate("partner")
    .populate("requester")
    .populate("skillOffered")
    .populate("skillWanted")
    .sort({ createdAt: -1 });
  res.json(matches);
};

