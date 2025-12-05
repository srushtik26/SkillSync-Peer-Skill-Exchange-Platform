import express from "express";
import { body } from "express-validator";
import { createSkill, getSkills } from "../controllers/skillController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  protect,
  [body("name").notEmpty().withMessage("Skill name required")],
  createSkill
);

router.get("/", getSkills);

export default router;

