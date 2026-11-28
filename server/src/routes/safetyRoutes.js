
import { Router } from "express";
import {
  signInHighRiskJob,
  signOutHighRiskJob,
  listActiveHighRiskJobs,
  safetyHistory,
} from "../controllers/safetyController.js";

import {
  protect,
  allowRoles,
  requireSection,
  requireProfileComplete,
} from "../middleware/auth.js";

const router = Router();

// Only Admin and Safety Personnel can access Safety Check.
router.use(
  protect,
  requireSection("safety"),
  requireProfileComplete,
);

router.post("/sign-in", signInHighRiskJob);
router.post("/sign-out", signOutHighRiskJob);
router.get("/active", listActiveHighRiskJobs);
router.get("/history", safetyHistory);

export default router;
