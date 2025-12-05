import User from "../models/User.js";
import Skill from "../models/Skill.js";
import Match from "../models/Match.js";

// Search users by filters
export const searchUsers = async (req, res) => {
  try {
    const { skill, city, availability, status } = req.query;
    const userId = req.user.userId;

    let query = { _id: { $ne: userId } }; // Exclude current user

    // Filter by skill (users who offer this skill)
    if (skill) {
      const skillDoc = await Skill.findOne({ name: new RegExp(skill, "i") });
      if (skillDoc) {
        query.skillsOffered = skillDoc._id;
      }
    }

    // Filter by city
    if (city) {
      query.city = new RegExp(city, "i");
    }

    // Filter by availability
    if (availability) {
      query.availability = new RegExp(availability, "i");
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    const users = await User.find(query)
      .populate("skillsOffered", "name category")
      .populate("skillsWant", "name category")
      .select("-password")
      .limit(50);

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search skills
export const searchSkills = async (req, res) => {
  try {
    const { q, category } = req.query;
    let query = {};

    if (q) {
      query.name = new RegExp(q, "i");
    }

    if (category) {
      query.category = new RegExp(category, "i");
    }

    const skills = await Skill.find(query).limit(50);
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

