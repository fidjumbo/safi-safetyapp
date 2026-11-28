
import { Router } from "express";
import { getRegistrationOptions } from "../controllers/referenceController.js";

const router = Router();

router.get("/registration-options", getRegistrationOptions);

export default router;
