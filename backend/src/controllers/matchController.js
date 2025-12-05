import { validationResult } from "express-validator";
import mongoose from "mongoose";
import Match from "../models/Match.js";
import User from "../models/User.js";
import { createNotification } from "./notificationController.js";


// --------------------------------------------------
// CREATE MATCH
// --------------------------------------------------
export const createMatch = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { offerSkillId, wantSkillId } = req.body;

  if (!offerSkillId || !wantSkillId) {
    return res.status(400).json({ message: "Both skills must be selected." });
  }

  // ❌ Cannot match same skill
  if (offerSkillId === wantSkillId) {
    return res.status(400).json({ message: "You cannot offer and want the same skill." });
  }

  try {
    const offerSkillObjectId = new mongoose.Types.ObjectId(offerSkillId);
    const wantSkillObjectId = new mongoose.Types.ObjectId(wantSkillId);

    const currentUser = await User.findById(req.user._id)
      .populate("skillsOffered", "_id name")
      .populate("skillsWant", "_id name");

    // ❌ Cannot match with own self
    if (!currentUser) {
      return res.status(404).json({ message: "User not found." });
    }

    // Check if user actually has these skills
    const hasOffered = currentUser.skillsOffered.some(s => s._id.toString() === offerSkillId);
    const hasWanted = currentUser.skillsWant.some(s => s._id.toString() === wantSkillId);

    if (!hasOffered) {
      return res.status(400).json({
        message: "You don't have this skill in your 'I can teach' list."
      });
    }

    if (!hasWanted) {
      return res.status(400).json({
        message: "You don't have this skill in your 'I want to learn' list."
      });
    }

    // --------------------------------------------------
    // FIND PARTNER (NO EXCLUSION — matching same partner allowed)
    // --------------------------------------------------
    const partner = await User.findOne({
      _id: { $ne: req.user._id },   // cannot match with yourself
      skillsOffered: wantSkillObjectId, // partner offers what user wants
      skillsWant: offerSkillObjectId,  // partner wants what user offers
    })
      .populate("skillsOffered", "name _id")
      .populate("skillsWant", "name _id");

    if (!partner) {
      return res.status(404).json({
        message:
          "No partner found with the correct skill exchange combination. Try different skills."
      });
    }

    // --------------------------------------------------
    // CREATE MATCH (even if previous match existed)
    // --------------------------------------------------
    const match = await Match.create({
      requester: req.user._id,
      partner: partner._id,
      skillOffered: offerSkillObjectId,
      skillWanted: wantSkillObjectId,
    });

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { matches: match._id },
    });

    await User.findByIdAndUpdate(partner._id, {
      $addToSet: { matches: match._id },
    });

    // NOTIFICATION
    await createNotification(
      partner._id,
      "match",
      "New Match Found!",
      `${req.user.name} matched with you for skill exchange.`,
      req.user._id,
      match._id
    );

    const populated = await match.populate([
      { path: "partner", select: "name email profilePicture bio city status verifiedSkills averageRating totalRatings" },
      { path: "skillOffered", select: "name category" },
      { path: "skillWanted", select: "name category" }
    ]);

    return res.status(201).json(populated);

  } catch (error) {
    console.error("Match creation error:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};


// --------------------------------------------------
// DEBUG MATCH — Shows all users + potential matches
// --------------------------------------------------
export const debugMatch = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id)
      .populate("skillsOffered", "name _id")
      .populate("skillsWant", "name _id");

    const allUsers = await User.find({ _id: { $ne: req.user._id } })
      .populate("skillsOffered", "name _id")
      .populate("skillsWant", "name _id");

    const potential = allUsers.filter(u => {
      const offersWhatIWant = currentUser.skillsWant.some(w =>
        u.skillsOffered.some(O => O._id.toString() === w._id.toString())
      );

      const wantsWhatIOffer = currentUser.skillsOffered.some(o =>
        u.skillsWant.some(W => W._id.toString() === o._id.toString())
      );

      return offersWhatIWant && wantsWhatIOffer;
    });

    return res.json({
      currentUser,
      allUsers,
      potentialMatches: potential
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// --------------------------------------------------
// LIST MATCHES — Always return partner = other person
// --------------------------------------------------
export const listMatches = async (req, res) => {
  try {
    const matches = await Match.find({
      $or: [
        { requester: req.user._id },
        { partner: req.user._id }
      ]
    })
      .populate("partner", "name email profilePicture bio city status verifiedSkills averageRating totalRatings")
      .populate("requester", "name email profilePicture bio city status verifiedSkills averageRating totalRatings")
      .populate("skillOffered", "name category")
      .populate("skillWanted", "name category")
      .sort({ createdAt: -1 });

    const transformed = matches.map(m => {
      const obj = m.toObject();

      if (m.partner._id.toString() === req.user._id.toString()) {
        obj.partner = obj.requester;
        obj.requester = { _id: req.user._id };

        // swap skills perspective
        const t = obj.skillOffered;
        obj.skillOffered = obj.skillWanted;
        obj.skillWanted = t;
      }

      return obj;
    });

    return res.json(transformed);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
