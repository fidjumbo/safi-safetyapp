import mongoose from "mongoose";
import { AREAS, DISCIPLINES } from "../constants/index.js";

const operatorPermitSchema = new mongoose.Schema(
  {
    permitNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    permitKey: { type: String, required: true, index: true },
    equipmentTag: { type: String, trim: true, default: "" },
    area: { type: String, enum: AREAS, required: true, index: true },
    discipline: {
      type: String,
      enum: DISCIPLINES,
      required: true,
      index: true,
    },
    jobDescription: { type: String, trim: true, maxlength: 500, default: "" },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    submittedAt: { type: Date, default: Date.now, index: true },
    status: {
      type: String,
      enum: ["PENDING_CLOSURE", "MATCHED", "REVIEW_REQUIRED"],
      default: "PENDING_CLOSURE",
      index: true,
    },
    matchedClosure: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SapClosure",
      default: null,
    },
    matchedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

operatorPermitSchema.index({ permitKey: 1, area: 1, status: 1 });
operatorPermitSchema.index({ area: 1, discipline: 1, submittedAt: -1 });
export default mongoose.model("OperatorPermit", operatorPermitSchema);
