import mongoose from "mongoose";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const publicFields =
  "firstName lastName role area company radioNumber profileImageUrl profileCompleted createdAt";

const getProfileImageUrls = async (user, includeOfficialId = false) => {
  const supabase = createClient(
    process.env.SUPABASE_URL.trim(),
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  );

  const bucket = process.env.SUPABASE_BUCKET;

  const getSignedUrl = async (path) => {
    if (!path) return "";

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, 60 * 60);

    if (error) {
      console.error("SUPABASE SIGNED URL ERROR:", error);
      return "";
    }

    return data.signedUrl;
  };

  const result = {
    profileImageUrl: await getSignedUrl(user.profileImagePath),
  };

  if (includeOfficialId) {
    result.officialIdImageUrl = await getSignedUrl(
      user.officialIdImagePath,
    );
  }

  return result;
};  

export const getMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select(
      "firstName lastName email phone role area company radioNumber profileImagePath officialIdImagePath profileCompleted createdAt",
    )
    .populate("company", "name code")
    .lean();

  if (!user) {
    return res.status(404).json({ message: "Profile not found." });
  }

  const imageUrls = await getProfileImageUrls(user, true);

  res.json({
    profile: {
      ...user,
      ...imageUrls,
    },
  });
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid profile ID." });
  }

  const user = await User.findOne({
    _id: id,
    status: "APPROVED",
  })
    .select(
      "firstName lastName role area company radioNumber profileImagePath profileCompleted createdAt",
    )
    .populate("company", "name code")
    .lean();

  if (!user) {
    return res.status(404).json({ message: "Profile not found." });
  }

  const imageUrls = await getProfileImageUrls(user);

  res.json({
    profile: {
      ...user,
      ...imageUrls,
    },
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const allowedFields = ["firstName", "lastName", "radioNumber"];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      const value = String(req.body[field]).trim();

      if (!value || value.length > (field === "radioNumber" ? 30 : 60)) {
        return res.status(400).json({
          message: `Please provide a valid ${field}.`,
        });
      }

      updates[field] = value;
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      message: "No valid profile changes were provided.",
    });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true },
  )
    .select(publicFields)
    .populate("company", "name code");

  if (!user) {
    return res.status(404).json({ message: "Profile not found." });
  }

  res.json({
    message: "Profile updated successfully.",
    profile: user,
  });
});

export const completeOnboarding = asyncHandler(async (req, res) => {
  const radioNumber = String(req.body.radioNumber || "").trim();

  if (!radioNumber || radioNumber.length > 30) {
    return res.status(400).json({
      message: "Please provide a valid radio number.",
    });
  }

  if (!req.file) {
    return res.status(400).json({
      message: "Please upload your profile picture.",
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_BUCKET;

  if (!supabaseUrl || !supabaseKey || !bucket) {
    return res.status(500).json({
      message: "Profile storage is not configured.",
    });
  }

  const extensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  if (!extensions[req.file.mimetype]) {
    return res.status(400).json({
      message: "Only JPG, PNG, and WebP images are allowed.",
    });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  const profileImagePath =
    `profile-images/${req.user._id}/${randomUUID()}.${extensions[req.file.mimetype]}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(profileImagePath, req.file.buffer, {
      contentType: req.file.mimetype,
      upsert: false,
    });

  if (uploadError) {
    console.error("SUPABASE PROFILE UPLOAD ERROR:", uploadError);

    return res.status(500).json({
      message: "Unable to upload your profile picture. Please try again.",
    });
  }

  try {
    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        status: "PENDING_ONBOARDING",
      },
      {
        $set: {
          radioNumber,
          profileImagePath,
          profileCompleted: true,
          status: "PENDING",
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("firstName lastName radioNumber profileCompleted status");

    if (!user) {
      await supabase.storage.from(bucket).remove([profileImagePath]);

      return res.status(403).json({
        message: "Your onboarding session is no longer valid.",
      });
    }

    return res.json({
      message:
        "Your profile has been completed successfully. Your registration is now awaiting administrator approval.",
      user,
    });
  } catch (error) {
    await supabase.storage.from(bucket).remove([profileImagePath]);
    throw error;
  }
});
