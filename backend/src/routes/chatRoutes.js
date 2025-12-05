import express from "express";
import {
  getChatMessages,
  sendMessage,
  markAsRead,
} from "../controllers/chatController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:matchId", protect, getChatMessages);
router.post("/", protect, sendMessage);
router.put("/:matchId/read", protect, markAsRead);

export default router;

