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
    
    // Get all skills for easy reference
    const allSkills = await Skill.find({});
    const skillMap = {};
    allSkills.forEach(s => {
      skillMap[s.name] = s._id;
    });
    
    // Create demo user
    const demoEmail = "demo@skillsync.dev";
    let existingDemo = await User.findOne({ email: demoEmail });
    
    if (!existingDemo) {
      const hashedPassword = await bcrypt.hash("skillsync", 10);
      existingDemo = await User.create({
        name: "Demo User",
        email: demoEmail,
        password: hashedPassword,
        bio: "This is a demo account. Feel free to explore SkillSync!",
        skillsOffered: [skillMap["Python"], skillMap["React"]],
        skillsWant: [skillMap["Guitar"], skillMap["Spanish"]],
        city: "San Francisco",
        availability: "Weekends"
      });
      console.log("✅ Created demo user:", demoEmail);
    } else {
      // Update demo user skills
      await User.findByIdAndUpdate(existingDemo._id, {
        skillsOffered: [skillMap["Python"], skillMap["React"]],
        skillsWant: [skillMap["Guitar"], skillMap["Spanish"]]
      });
      console.log("✅ Updated demo user skills");
    }
    
    // Create test user 1 - Can match with demo user
    // Demo offers Python/React, wants Guitar/Spanish
    // Test1 offers Guitar/Spanish, wants Python/React
    const test1Email = "test1@skillsync.dev";
    let test1 = await User.findOne({ email: test1Email });
    if (!test1) {
      const hashedPassword = await bcrypt.hash("test123", 10);
      test1 = await User.create({
        name: "Test User 1",
        email: test1Email,
        password: hashedPassword,
        bio: "I can teach Guitar and Spanish, want to learn Python and React!",
        skillsOffered: [skillMap["Guitar"], skillMap["Spanish"]],
        skillsWant: [skillMap["Python"], skillMap["React"]],
        city: "New York",
        availability: "Weekdays"
      });
      console.log("✅ Created test user 1 (can match with demo)");
    } else {
      await User.findByIdAndUpdate(test1._id, {
        skillsOffered: [skillMap["Guitar"], skillMap["Spanish"]],
        skillsWant: [skillMap["Python"], skillMap["React"]]
      });
      console.log("✅ Updated test user 1");
    }
    
    // Create test user 2 - Another potential match
    const test2Email = "test2@skillsync.dev";
    let test2 = await User.findOne({ email: test2Email });
    if (!test2) {
      const hashedPassword = await bcrypt.hash("test123", 10);
      test2 = await User.create({
        name: "Test User 2",
        email: test2Email,
        password: hashedPassword,
        bio: "I can teach JavaScript and Piano, want to learn Data Analysis!",
        skillsOffered: [skillMap["JavaScript"], skillMap["Piano"]],
        skillsWant: [skillMap["Data Analysis"], skillMap["Public Speaking"]],
        city: "Los Angeles",
        availability: "Flexible"
      });
      console.log("✅ Created test user 2");
    } else {
      await User.findByIdAndUpdate(test2._id, {
        skillsOffered: [skillMap["JavaScript"], skillMap["Piano"]],
        skillsWant: [skillMap["Data Analysis"], skillMap["Public Speaking"]]
      });
      console.log("✅ Updated test user 2");
    }
    
    console.log("\n📊 Seed Summary:");
    console.log("- Demo User: Offers Python, React | Wants Guitar, Spanish");
    console.log("- Test User 1: Offers Guitar, Spanish | Wants Python, React (MATCHES WITH DEMO!)");
    console.log("- Test User 2: Offers JavaScript, Piano | Wants Data Analysis, Public Speaking");
    console.log("\n✅ Seeding complete!");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  }
};

seed();

