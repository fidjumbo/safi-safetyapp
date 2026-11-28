import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { z } from "zod";
import User from "../models/User.js";
import Company from "../models/Company.js";
import { ROLES, AREAS } from "../constants/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const registerSchema = z.object({
  section: z.enum(["safety", "permits"]),
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  email: z.string().trim().email(),
  phone: z.string().trim().min(6).max(30),
  password: z.string().min(10),
  role: z.enum([ROLES.OPERATOR, ROLES.SAP_PERSONNEL, ROLES.SAFETY_PERSONNEL]),
  area: z.enum(AREAS).optional(),
  company: z.string().optional(),
});

const loginSchema = z.object({
  section: z.enum(["safety", "permits"]),
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const signToken = (user) =>
  jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "12h",
  });

const signOnboardingToken = (user) =>
  jwt.sign(
    { sub: user._id, purpose: "onboarding" },
    process.env.JWT_SECRET,
    { expiresIn: "30m" },
  );  

export const register = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);

  if (!req.file) {
    return res.status(400).json({
      message: "Please upload your official ID card image.",
    });
  }

  if (data.section === "safety" && data.role !== ROLES.SAFETY_PERSONNEL) {
    return res.status(400).json({
      message: "Only Safety Personnel can register through Safety Check.",
    });
  }

  if (
    data.section === "permits" &&
    ![ROLES.OPERATOR, ROLES.SAP_PERSONNEL].includes(data.role)
  ) {
    return res.status(400).json({
      message:
        "Only Operators and SAP Personnel can register through Permit Tracker.",
    });
  }

  const permitRoles = [ROLES.OPERATOR, ROLES.SAP_PERSONNEL];

if (permitRoles.includes(data.role) && !data.area) {
  return res.status(400).json({
    message: "Please select your assigned area.",
  });
}

if (data.role === ROLES.SAFETY_PERSONNEL && data.area) {
  return res.status(400).json({
    message: "Area selection is only available to Permit Tracker personnel.",
  });
}

if (!data.company || !mongoose.isValidObjectId(data.company)) {
  return res.status(400).json({
    message: "Please select a valid company.",
  });
}

const company = await Company.findOne({
  _id: data.company,
  isActive: true,
});

if (!company) {
  return res.status(400).json({
    message: "The selected company is unavailable. Please choose another.",
  });
}

if (
  data.role === ROLES.OPERATOR &&
  !["NLNG", "AMAIDEN"].includes(company.name.trim().toUpperCase())
) {
  return res.status(400).json({
    message: "Operators can only register under NLNG or AMAIDEN.",
  });
}

  const email = data.email.toLowerCase();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.status(409).json({
      message: "An account with this email address already exists.",
    });
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_BUCKET;

  if (!supabaseUrl || !supabaseKey || !bucket) {
    return res.status(500).json({
      message:
        "File storage is not configured. Please contact the administrator.",
    });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  const userId = new mongoose.Types.ObjectId();

  const extensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const officialIdImagePath = `official-ids/${userId}/${randomUUID()}.${extensions[req.file.mimetype]}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(officialIdImagePath, req.file.buffer, {
      contentType: req.file.mimetype,
      upsert: false,
    });

if (uploadError) {
  console.error("SUPABASE ID UPLOAD ERROR:", uploadError);

  return res.status(500).json({
    message: "Unable to upload your official ID. Please try again.",
  });
}

  let user;

  try {
    user = await User.create({
      _id: userId,
      firstName: data.firstName,
      lastName: data.lastName,
      email,
      phone: data.phone,
      passwordHash,
      role: data.role,
      area: permitRoles.includes(data.role) ? data.area : null,
      company: company?._id || null,
      officialIdImagePath,
      status: "PENDING_ONBOARDING",
      profileCompleted: false,
    });
  } catch (error) {
    await supabase.storage.from(bucket).remove([officialIdImagePath]);
    throw error;
  }

 res.status(201).json({
  message: "Registration successful. Please complete your profile.",
  onboardingToken: signOnboardingToken(user),
  user: {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    status: user.status,
  },
});
});

export const login = asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);

  const email = data.email.toLowerCase();

  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
    return res.status(401).json({
      message: "Email or password is incorrect.",
    });
  }

 if (user.status !== "APPROVED") {
  const messages = {
    PENDING_ONBOARDING: "Please complete your profile before signing in.",
    PENDING: "Your account is awaiting administrator approval.",
    SUSPENDED: "Your account is suspended.",
  };

  return res.status(403).json({
    message: messages[user.status] || "Your account is unavailable.",
  });
}

  // Admin is permitted to enter both sections.
  if (user.role !== ROLES.ADMIN) {
    const safetyAllowed = user.role === ROLES.SAFETY_PERSONNEL;
    const permitsAllowed = [ROLES.OPERATOR, ROLES.SAP_PERSONNEL].includes(
      user.role,
    );

    if (data.section === "safety" && !safetyAllowed) {
      return res.status(403).json({
        message: "You are not authorised to access Safety Check.",
      });
    }

    if (data.section === "permits" && !permitsAllowed) {
      return res.status(403).json({
        message: "You are not authorised to access Permit Tracker.",
      });
    }
  }

  res.json({
    token: signToken(user),
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
      area: user.area,
      company: user.company,
      radioNumber: user.radioNumber,
      profileImageUrl: user.profileImageUrl,
      profileCompleted: user.profileCompleted,
    },
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
