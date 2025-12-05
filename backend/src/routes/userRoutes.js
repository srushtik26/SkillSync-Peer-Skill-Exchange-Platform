import express from "express";
import multer from "multer";
import { body } from "express-validator";
import { getMe, updateMe } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, "backend/uploads");
  },
  filename: function (_req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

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

