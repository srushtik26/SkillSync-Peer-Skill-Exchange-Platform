import express from "express";
import {
  searchUsers,
  searchSkills,
} from "../controllers/searchController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/users", protect, searchUsers);
router.get("/skills", protect, searchSkills);

export default router;

