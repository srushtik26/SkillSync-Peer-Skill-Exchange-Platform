import Rating from "../models/Rating.js";
import User from "../models/User.js";
import Match from "../models/Match.js";
import { createNotification } from "./notificationController.js";

// Create a rating
export const createRating = async (req, res) => {
  try {
    const { matchId, skillId, rating, review } = req.body;
    const fromUserId = req.user.userId;

    // Verify match
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    const toUserId =
      match.requester.toString() === fromUserId
        ? match.partner
        : match.requester;

    // Check if rating already exists
    const existingRating = await Rating.findOne({
      fromUser: fromUserId,
      match: matchId,
    });

    if (existingRating) {
      return res.status(400).json({ message: "Rating already exists" });
    }

    // Create rating
    const newRating = await Rating.create({
      fromUser: fromUserId,
      toUser: toUserId,
      match: matchId,
      skill: skillId,
      rating,
      review,
    });

    // Update user's average rating
    const allRatings = await Rating.find({ toUser: toUserId });
    const totalRatings = allRatings.length;
    const sumRatings = allRatings.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = sumRatings / totalRatings;

    await User.findByIdAndUpdate(toUserId, {
      averageRating: averageRating.toFixed(1),
      totalRatings: totalRatings,
    });

    // Create notification
    await createNotification(
      toUserId,
      "rating",
      "New Rating Received",
      `You received a ${rating}-star rating!`,
      fromUserId,
      matchId
    );

    res.status(201).json(newRating);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get ratings for a user
export const getUserRatings = async (req, res) => {
  try {
    const { userId } = req.params;
    const ratings = await Rating.find({ toUser: userId })
      .populate("fromUser", "name profilePicture")
      .populate("skill", "name")
      .populate("match")
      .sort({ createdAt: -1 });

    res.json(ratings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

