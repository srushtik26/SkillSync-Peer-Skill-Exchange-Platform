import Chat from "../models/Chat.js";
import Match from "../models/Match.js";
import { getIO } from "../socket/socketHandler.js";

// Get chat messages for a match
export const getChatMessages = async (req, res) => {
  try {
    const { matchId } = req.params;
    const userId = req.user._id;

    // Verify user is part of this match
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    if (
      match.requester.toString() !== userId &&
      match.partner.toString() !== userId
    ) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const messages = await Chat.find({ match: matchId })
      .populate("sender", "name profilePicture")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const { matchId, receiverId, message } = req.body;
    const senderId = req.user._id;

    // Verify match
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    if (
      match.requester.toString() !== senderId &&
      match.partner.toString() !== senderId
    ) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const chatMessage = await Chat.create({
      match: matchId,
      sender: senderId,
      receiver: receiverId,
      message,
    });

    const populatedMessage = await Chat.findById(chatMessage._id).populate(
      "sender",
      "name profilePicture"
    );

    // Emit via socket
    const io = getIO();
    io.to(`user:${receiverId}`).emit("new-message", {
      matchId,
      senderId,
      message: populatedMessage,
    });

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark messages as read
export const markAsRead = async (req, res) => {
  try {
    const { matchId } = req.params;
    const userId = req.user._id;

    await Chat.updateMany(
      { match: matchId, receiver: userId, read: false },
      { read: true }
    );

    res.json({ message: "Messages marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

