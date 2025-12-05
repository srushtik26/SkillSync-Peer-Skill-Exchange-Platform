import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import Skill from "../models/Skill.js";
import User from "../models/User.js";

dotenv.config();

const skills = [
  { name: "JavaScript", category: "Programming" },
  { name: "Python", category: "Programming" },
  { name: "React", category: "Programming" },
  { name: "Guitar", category: "Music" },
  { name: "Piano", category: "Music" },
  { name: "Public Speaking", category: "Soft Skills" },
  { name: "Data Analysis", category: "Data" },
  { name: "Spanish", category: "Language" },
  { name: "French", category: "Language" },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Seed skills
    await Skill.deleteMany({});
    await Skill.insertMany(skills);
    console.log("✅ Seeded skills");
    
    // Create demo user
    const demoEmail = "demo@skillsync.dev";
    const existingDemo = await User.findOne({ email: demoEmail });
    
    if (!existingDemo) {
      const hashedPassword = await bcrypt.hash("skillsync", 10);
      const demoUser = await User.create({
        name: "Demo User",
        email: demoEmail,
        password: hashedPassword,
        bio: "This is a demo account. Feel free to explore SkillSync!",
        skillsOffered: ["Python", "React"],
        skillsWant: ["Guitar", "Spanish"],
        city: "San Francisco",
        availability: "Weekends"
      });
      console.log("✅ Created demo user:", demoEmail);
    } else {
      console.log("ℹ️  Demo user already exists:", demoEmail);
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  }
};

seed();

