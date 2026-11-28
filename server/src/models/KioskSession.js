import mongoose from "mongoose";

const kioskSessionSchema = new mongoose.Schema(
  {
    stationKey: {
      type: String,
      required: true,
      unique: true,
      default: "main-entrance",
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    activatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

kioskSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("KioskSession", kioskSessionSchema);