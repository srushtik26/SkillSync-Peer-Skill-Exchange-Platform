import express from "express";
import {
  createRating,
  getUserRatings,
} from "../controllers/ratingController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createRating);
router.get("/user/:userId", protect, getUserRatings);

export default router;

