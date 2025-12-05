import { validationResult } from "express-validator";
import Skill from "../models/Skill.js";

export const createSkill = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { name, category } = req.body;
  try {
    const existing = await Skill.findOne({ name });
    if (existing) return res.status(400).json({ message: "Skill already exists" });
    const skill = await Skill.create({ name, category });
    res.status(201).json(skill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getSkills = async (_req, res) => {
  const skills = await Skill.find().sort({ name: 1 });
  res.json(skills);
};

