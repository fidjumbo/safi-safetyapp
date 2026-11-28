import { Router } from "express";
import {
  getMyProfile,
  getPublicProfile,
  updateMyProfile,
} from "../controllers/profileController.js";
import multer from "multer";
import { completeOnboarding } from "../controllers/profileController.js";
import { requireOnboarding } from "../middleware/auth.js";
import { protect } from "../middleware/auth.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error("Only JPG, PNG, and WebP images are allowed."));
    }

    cb(null, true);
  },
});

router.post(
  "/onboarding",
  requireOnboarding,
  upload.single("profileImage"),
  completeOnboarding,
);

router.use(protect);

// Put /me before /:id so it is treated as the current user's profile.
router.get("/me", getMyProfile);
router.patch("/me", updateMyProfile);
router.get("/:id", getPublicProfile);

export default router;
