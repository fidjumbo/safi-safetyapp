
import { Router } from "express";
import {
  listCompanies,
  createCompany,
  updateCompany,
} from "../controllers/companyController.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();

// All company management operations require an approved Admin account.
router.use(protect, allowRoles("ADMIN"));

router.get("/", listCompanies);
router.post("/", createCompany);
router.patch("/:id", updateCompany);

export default router;
