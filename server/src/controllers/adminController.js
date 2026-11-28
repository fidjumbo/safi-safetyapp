import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { writeAudit } from "../services/audit.js";
import { createClient } from "@supabase/supabase-js";


export const listUsers = asyncHandler(async (req, res) => {
  const { role, status, q, page = 1, limit = 25 } = req.query;

  const filter = {};

  if (role) filter.role = role;
  if (status) filter.status = status;

  if (q) {
    const search = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { firstName: new RegExp(search, "i") },
      { lastName: new RegExp(search, "i") },
      { email: new RegExp(search, "i") },
    ];
  }

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_BUCKET;

  if (!supabaseUrl || !supabaseKey || !bucket) {
    return res.status(500).json({
      message: "Image storage is not configured.",
    });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  const getSignedUrl = async (path) => {
    if (!path) return "";

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, 60 * 60);

    if (error) {
      console.error("ADMIN USER IMAGE ERROR:", error);
      return "";
    }

    return data.signedUrl;
  };

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-passwordHash")
      .populate("company", "name code")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),

    User.countDocuments(filter),
  ]);

  const usersWithImages = await Promise.all(
    users.map(async (user) => {
      const [profileImageUrl, officialIdImageUrl] = await Promise.all([
        getSignedUrl(user.profileImagePath),
        getSignedUrl(user.officialIdImagePath),
      ]);

      const {
        profileImagePath,
        officialIdImagePath,
        ...safeUser
      } = user;

      return {
        ...safeUser,
        profileImageUrl,
        officialIdImageUrl,
      };
    }),
  );

  res.json({
    users: usersWithImages,
    total,
    page: safePage,
    pages: Math.ceil(total / safeLimit),
  });
});


export const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["APPROVED", "SUSPENDED", "PENDING"].includes(status)) {
    return res.status(400).json({ message: "Invalid account status." });
  }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found." });
  if (String(user._id) === String(req.user._id)) {
    return res
      .status(400)
      .json({ message: "You cannot change your own account status here." });
  }
  user.status = status;
  if (status === "APPROVED") {
    user.approvedBy = req.user._id;
    user.approvedAt = new Date();
  }
  await user.save();
  await writeAudit(req, `USER_${status}`, "User", user._id, {
    role: user.role,
  });
  res.json({ user });
});
