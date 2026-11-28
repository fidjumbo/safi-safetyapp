import mongoose from "mongoose";

const activeHighRiskJobSchema = new mongoose.Schema(
  {
    permitNumber: { type: String, required: true, trim: true, uppercase: true },
    permitKey: { type: String, required: true },
    equipmentTag: { type: String, required: true, trim: true, uppercase: true },
    jobType: { type: String, trim: true, default: "" },
    area: { type: String, default: "" },
    signedInAt: { type: Date, default: Date.now },
    signedOutAt: { type: Date, default: null },
    signedInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    signedOutBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "SIGNED_OUT"],
      default: "ACTIVE",
      index: true,
    },
  },
  { timestamps: true },
);

activeHighRiskJobSchema.index(
  { permitKey: 1, equipmentTag: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: "ACTIVE" } },
);
activeHighRiskJobSchema.index({ status: 1, signedInAt: -1 });
export default mongoose.model("ActiveHighRiskJob", activeHighRiskJobSchema);
