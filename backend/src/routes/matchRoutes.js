import express from "express";
import { body } from "express-validator";
import { createMatch, listMatches } from "../controllers/matchController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  protect,
  [
    body("offerSkillId").notEmpty().withMessage("offerSkillId required"),
    body("wantSkillId").notEmpty().withMessage("wantSkillId required"),
  ],
  createMatch
);

router.get("/", protect, listMatches);

export default router;

