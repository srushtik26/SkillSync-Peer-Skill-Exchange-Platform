import express from "express";
import { body } from "express-validator";
import { createMatch, listMatches, debugMatch } from "../controllers/matchController.js";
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
router.get("/debug", protect, debugMatch); // Debug endpoint

export default router;

