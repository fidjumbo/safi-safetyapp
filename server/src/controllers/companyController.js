
import Company from "../models/Company.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listCompanies = asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const filter = {};

  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  if (q) {
    filter.name = {
      $regex: String(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
  }

  const companies = await Company.find(filter)
    .sort({ name: 1 })
    .lean();

  res.json({ companies });
});

export const createCompany = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const code = String(req.body.code || "").trim();
  const description = String(req.body.description || "").trim();

  if (!name) {
    return res.status(400).json({
      message: "Company name is required.",
    });
  }

  if (name.length > 120 || code.length > 30 || description.length > 300) {
    return res.status(400).json({
      message: "One or more company fields exceed the allowed length.",
    });
  }

  const existing = await Company.findOne({
    name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
  });

  if (existing) {
    return res.status(409).json({
      message: "A company with this name already exists.",
    });
  }

  const company = await Company.create({
    name,
    code,
    description,
  });

  res.status(201).json({
    message: "Company added successfully.",
    company,
  });
});

export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);

  if (!company) {
    return res.status(404).json({
      message: "Company not found.",
    });
  }

  const { name, code, description, isActive } = req.body;

  if (name !== undefined) {
    const cleanName = String(name).trim();

    if (!cleanName || cleanName.length > 120) {
      return res.status(400).json({
        message: "Enter a valid company name.",
      });
    }

    const duplicate = await Company.findOne({
      _id: { $ne: company._id },
      name: {
        $regex: `^${cleanName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
    });

    if (duplicate) {
      return res.status(409).json({
        message: "Another company already uses this name.",
      });
    }

    company.name = cleanName;
  }

  if (code !== undefined) {
    if (String(code).trim().length > 30) {
      return res.status(400).json({ message: "Company code is too long." });
    }
    company.code = String(code).trim();
  }

  if (description !== undefined) {
    if (String(description).trim().length > 300) {
      return res.status(400).json({ message: "Description is too long." });
    }
    company.description = String(description).trim();
  }

  if (isActive !== undefined) {
    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false.",
      });
    }
    company.isActive = isActive;
  }

  await company.save();

  res.json({
    message: "Company updated successfully.",
    company,
  });
});
