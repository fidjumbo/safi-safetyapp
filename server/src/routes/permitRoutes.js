
import { Router } from "express";
import {
  submitOperatorPermit,
  submitSapClosure,
  listOperatorPermits,
  listSapClosures,
  permitSummary,
} from "../controllers/permitController.js";

import {
  protect,
  allowRoles,
  requireSection,
  requireProfileComplete,
} from "../middleware/auth.js";

const router = Router();

// Only Admin, Operators and SAP Personnel can access Permit Tracker.
// Profile onboarding must be completed first.
router.use(
  protect,
  requireSection("permits"),
  requireProfileComplete,
);


router.get(
  "/summary",
  allowRoles("ADMIN", "OPERATOR"),
  permitSummary,
);

router.post(
  "/operator",
  allowRoles("OPERATOR"),
  submitOperatorPermit,
);

router.get(
  "/operator",
  allowRoles("ADMIN", "OPERATOR"),
  listOperatorPermits,
);

router.post(
  "/sap-closures",
  allowRoles("SAP_PERSONNEL"),
  submitSapClosure,
);

router.get(
  "/sap-closures",
  allowRoles("ADMIN", "OPERATOR"),
  listSapClosures,
);


export default router;
