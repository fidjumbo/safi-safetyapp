
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({
      message: "Session expired. Please sign in again.",
    });
  }

  const user = await User.findById(payload.sub).select("-passwordHash");

  if (!user || user.status !== "APPROVED") {
    return res.status(401).json({
      message: "Account is unavailable or awaiting approval.",
    });
  }

  req.user = user;
  next();
});

export const requireOnboarding = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({
      message: "Onboarding session required.",
    });
  }

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({
      message: "Your onboarding session has expired. Please register again.",
    });
  }

  if (payload.purpose !== "onboarding") {
    return res.status(403).json({
      message: "This session cannot be used for onboarding.",
    });
  }

  const user = await User.findById(payload.sub);

  if (!user || user.status !== "PENDING_ONBOARDING") {
    return res.status(403).json({
      message: "This onboarding session is no longer valid.",
    });
  }

  req.user = user;
  next();
});

// Restrict access to specific roles.
export const allowRoles =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };

// Restrict access to the correct operational section.
// Admin is permitted in both sections.
export const requireSection = (section) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  if (req.user.role === "ADMIN") {
    return next();
  }

  const allowedRoles = {
    safety: ["SAFETY_PERSONNEL"],
    permits: ["OPERATOR", "SAP_PERSONNEL"],
  };

  if (
    !allowedRoles[section] ||
    !allowedRoles[section].includes(req.user.role)
  ) {
    return res.status(403).json({
      message: `You are not authorised to access ${section === "safety" ? "Safety Check" : "Permit Tracker"}.`,
    });
  }

  next();
};

// Block operational access until first-login onboarding is complete.
// Apply this only to operational routes, not onboarding or /me.
export const requireProfileComplete = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  if (!req.user.profileCompleted) {
    return res.status(403).json({
      code: "PROFILE_INCOMPLETE",
      message: "Please complete your profile before accessing this section.",
    });
  }

  next();
};
