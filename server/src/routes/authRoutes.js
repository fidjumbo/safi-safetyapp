import { Router } from "express";
import { register, login, me } from "../controllers/authController.js";
import {
  activateKiosk,
  revokeKiosk,
} from "../controllers/kioskController.js";

import {
  protect,
  requireSection,
  requireProfileComplete,
} from "../middleware/auth.js";
import multer from "multer";


const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB maximum
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error("Only JPG, PNG, and WebP images are allowed."));
    }

    cb(null, true);
  },
});

router.post("/register", upload.single("officialId"), register);
router.post("/login", login);
router.get("/me", protect, me);
router.post(
  "/kiosk-session",
  protect,
  requireSection("safety"),
  requireProfileComplete,
  activateKiosk,
);

router.delete(
  "/kiosk-session",
  protect,
  requireSection("safety"),
  requireProfileComplete,
  revokeKiosk,
);

export default router;
