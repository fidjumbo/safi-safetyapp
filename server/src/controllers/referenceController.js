
import Company from "../models/Company.js";
import { AREAS } from "../constants/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getRegistrationOptions = asyncHandler(async (req, res) => {
  const companies = await Company.find({ isActive: true })
    .select("_id name code")
    .sort({ name: 1 })
    .lean();

  res.json({
    areas: AREAS,
    companies,
  });
});
