import { Router } from "express";
import {
  signInHighRiskJob,
  signOutHighRiskJob,
} from "../controllers/safetyController.js";
import { requireKioskSession } from "../middleware/requireKioskSession.js";

const router = Router();

router.use(requireKioskSession);

router.post("/sign-in", signInHighRiskJob);
router.post("/sign-out", signOutHighRiskJob);

export default router;