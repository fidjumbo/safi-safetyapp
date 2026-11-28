import mongoose from "mongoose";
import { ROLES, AREAS } from "../constants/index.js";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["PENDING_ONBOARDING", "PENDING", "APPROVED", "SUSPENDED"],
      default: "PENDING",
      index: true,
    },
    area: {
      type: String,
      enum: [...AREAS, null],
      default: null,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      default: null,
      index: true,
    },
    radioNumber: {
      type: String,
      trim: true,
      default: "",
    },
    profileImageUrl: {
      type: String,
      default: "",
    },
    profileImagePath: {
      type: String,
      default: "",
    },
    officialIdImageUrl: {
      type: String,
      default: "",
    },
    officialIdImagePath: {
      type: String,
      default: "",
    },
    profileCompleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

userSchema.index({ role: 1, status: 1, area: 1 });
userSchema.index({ company: 1, role: 1, status: 1 });

export default mongoose.model("User", userSchema);
