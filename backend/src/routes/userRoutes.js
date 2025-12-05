import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { body } from "express-validator";
import { getMe, updateMe } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    // Uploads folder relative to backend/src/routes
    const uploadPath = path.join(__dirname, "..", "..", "uploads");
    cb(null, uploadPath);
  },
  filename: function (_req, file, cb) {
    // Sanitize filename
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
    cb(null, `${Date.now()}-${sanitizedName}`);
  },
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed (jpeg, jpg, png, gif, webp)"));
    }
  },
});

router.get("/me", protect, getMe);

router.put(
  "/me",
  protect,
  upload.single("profilePicture"),
  [
    body("name").optional().isLength({ min: 2 }),
    body("bio").optional().isLength({ max: 300 }),
    body("skillsOffered").optional().isArray(),
    body("skillsWant").optional().isArray(),
  ],
  updateMe
);

export default router;

