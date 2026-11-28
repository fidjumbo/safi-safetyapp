import crypto from "node:crypto";
import KioskSession from "../models/KioskSession.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const KIOSK_SESSION_DAYS = 14;

export const activateKiosk = asyncHandler(async (req, res) => {
  if (req.user.role !== "SAFETY_PERSONNEL") {
    return res.status(403).json({
      message: "Only approved Safety Personnel can activate the Entrance Kiosk.",
    });
  }

  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const expiresAt = new Date(
    Date.now() + KIOSK_SESSION_DAYS * 24 * 60 * 60 * 1000,
  );

  await KioskSession.findOneAndUpdate(
    { stationKey: "main-entrance" },
    {
      $set: {
        tokenHash,
        activatedBy: req.user._id,
        expiresAt,
        revokedAt: null,
      },
      $setOnInsert: {
        stationKey: "main-entrance",
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
    },
  );

  res.json({
    message: "Entrance Kiosk activated successfully.",
    token,
    expiresAt,
  });
});

export const revokeKiosk = asyncHandler(async (req, res) => {
  if (req.user.role !== "SAFETY_PERSONNEL" && req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "You are not authorised to revoke the Entrance Kiosk session.",
    });
  }

  await KioskSession.findOneAndUpdate(
    { stationKey: "main-entrance", revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );

  res.json({
    message: "Entrance Kiosk session revoked.",
  });
});