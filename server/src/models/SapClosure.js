import mongoose from "mongoose";
import { AREAS, DISCIPLINES } from "../constants/index.js";

const sapClosureSchema = new mongoose.Schema(
  {
    permitNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    permitKey: { type: String, required: true, index: true },
    workOrderNumber: { type: String, trim: true, default: "", index: true },
    notificationNumber: { type: String, trim: true, default: "" },
    area: { type: String, enum: AREAS, required: true, index: true },
    discipline: {
      type: String,
      enum: DISCIPLINES,
      required: true,
      index: true,
    },
    jobDescription: { type: String, trim: true, maxlength: 500, default: "" },
    closedAt: { type: Date, required: true, index: true },
    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    matchStatus: {
      type: String,
      enum: ["MATCHED", "UNMATCHED_CLOSURE", "REVIEW_REQUIRED"],
      default: "UNMATCHED_CLOSURE",
      index: true,
    },
    matchedPermit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OperatorPermit",
      default: null,
    },
    matchedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

sapClosureSchema.index({ permitKey: 1, area: 1, matchStatus: 1 });
sapClosureSchema.index(
  { permitKey: 1, area: 1 },
  { unique: true }
);
sapClosureSchema.index({ area: 1, discipline: 1, closedAt: -1 });
export default mongoose.model("SapClosure", sapClosureSchema);
