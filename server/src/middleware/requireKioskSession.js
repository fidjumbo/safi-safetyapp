import crypto from "node:crypto";
import KioskSession from "../models/KioskSession.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireKioskSession = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({
      message: "Entrance Kiosk session required.",
    });
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const session = await KioskSession.findOne({
    stationKey: "main-entrance",
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    return res.status(401).json({
      code: "KIOSK_SESSION_EXPIRED",
      message: "Entrance Kiosk session has expired. Please activate it again.",
    });
  }

  const user = await User.findById(session.activatedBy).select("-passwordHash");

  if (
    !user ||
    user.status !== "APPROVED" ||
    user.role !== "SAFETY_PERSONNEL" ||
    !user.profileCompleted
  ) {
    return res.status(403).json({
      message: "The account that activated this station is no longer authorised.",
    });
  }

  req.user = user;
  req.kioskSession = session;

  next();
});