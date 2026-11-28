import OperatorPermit from "../models/OperatorPermit.js";
import SapClosure from "../models/SapClosure.js";
import { z } from "zod";
import { AREAS, DISCIPLINES } from "../constants/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createOperatorPermit,
  createSapClosure,
} from "../services/matching.js";

const operatorSchema = z.object({
  permitNumber: z.string().min(1).max(80),
  equipmentTag: z.string().max(80).optional(),
  area: z.enum(AREAS),
  discipline: z.enum(DISCIPLINES),
  jobDescription: z.string().max(500).optional(),
});
const closureSchema = z.object({
  permitNumber: z.string().min(1).max(80),
  workOrderNumber: z.string().max(80).optional(),
  notificationNumber: z.string().max(80).optional(),
  area: z.enum(AREAS),
  discipline: z.enum(DISCIPLINES),
  jobDescription: z.string().max(500).optional(),
  closedAt: z.string().datetime(),
});

export const submitOperatorPermit = asyncHandler(async (req, res) => {
  const data = operatorSchema.parse(req.body);
  const permit = await createOperatorPermit(req, data);
  res.status(201).json({ permit });
});

export const submitSapClosure = asyncHandler(async (req, res) => {
  const data = closureSchema.parse(req.body);
  const closure = await createSapClosure(req, {
    ...data,
    closedAt: new Date(data.closedAt),
  });
  res.status(201).json({ closure });
});

export const listOperatorPermits = asyncHandler(async (req, res) => {
  const {
    status,
    area,
    discipline,
    date,
    page = 1,
    limit = 25,
    mine,
  } = req.query;

  const filter = {};

  if (status) filter.status = status;
  if (area) filter.area = area;
  if (discipline) filter.discipline = discipline;

  if (req.user.role === "OPERATOR" && mine === "true") {
    filter.submittedBy = req.user._id;
  }

  // Nigeria uses West Africa Time (UTC+1).
  // The selected date is interpreted as midnight-to-midnight in WAT.
  if (date) {
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

    if (!dateMatch) {
      return res.status(400).json({
        message: "Invalid date. Use YYYY-MM-DD.",
      });
    }

    const [, year, month, day] = dateMatch;
    const calendarDate = new Date(
      Date.UTC(Number(year), Number(month) - 1, Number(day)),
    );

    if (
      calendarDate.getUTCFullYear() !== Number(year) ||
      calendarDate.getUTCMonth() !== Number(month) - 1 ||
      calendarDate.getUTCDate() !== Number(day)
    ) {
      return res.status(400).json({
        message: "Invalid calendar date.",
      });
    }

    const start = new Date(calendarDate.getTime() - 60 * 60 * 1000);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    filter.submittedAt = {
      $gte: start,
      $lt: end,
    };
  }

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);

  const [permits, total] = await Promise.all([
    OperatorPermit.find(filter)
      .populate("submittedBy", "firstName lastName radioNumber")
      .populate("matchedClosure", "permitNumber closedAt matchStatus")
      .sort({ submittedAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),

    OperatorPermit.countDocuments(filter),
  ]);

  res.json({
    permits,
    total,
    page: safePage,
    pages: Math.ceil(total / safeLimit),
  });
});

export const listSapClosures = asyncHandler(async (req, res) => {
  const {
    matchStatus,
    area,
    discipline,
    date,
    page = 1,
    limit = 25,
  } = req.query;

  const filter = {};

  if (matchStatus) {
    if (
      !["MATCHED", "UNMATCHED_CLOSURE", "REVIEW_REQUIRED"].includes(
        matchStatus,
      )
    ) {
      return res.status(400).json({
        message: "Invalid matching status.",
      });
    }

    filter.matchStatus = matchStatus;
  }

  if (area) filter.area = area;
  if (discipline) filter.discipline = discipline;

  // Interpret the selected calendar date using Nigeria's WAT timezone.
  if (date) {
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

    if (!dateMatch) {
      return res.status(400).json({
        message: "Invalid date. Use YYYY-MM-DD.",
      });
    }

    const [, year, month, day] = dateMatch;

    const calendarDate = new Date(
      Date.UTC(Number(year), Number(month) - 1, Number(day)),
    );

    if (
      calendarDate.getUTCFullYear() !== Number(year) ||
      calendarDate.getUTCMonth() !== Number(month) - 1 ||
      calendarDate.getUTCDate() !== Number(day)
    ) {
      return res.status(400).json({
        message: "Invalid calendar date.",
      });
    }

    const start = new Date(calendarDate.getTime() - 60 * 60 * 1000);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    filter.closedAt = {
      $gte: start,
      $lt: end,
    };
  }

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);

  const [closures, total, matched, unmatched, reviewRequired] =
    await Promise.all([
      SapClosure.find(filter)
        .populate(
          "enteredBy",
          "firstName lastName radioNumber area role profileImageUrl",
        )
        .sort({ closedAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),

      SapClosure.countDocuments(filter),

      SapClosure.countDocuments({
        ...filter,
        matchStatus: "MATCHED",
      }),

      SapClosure.countDocuments({
        ...filter,
        matchStatus: "UNMATCHED_CLOSURE",
      }),

      SapClosure.countDocuments({
        ...filter,
        matchStatus: "REVIEW_REQUIRED",
      }),
    ]);

  res.json({
    closures,
    total,
    page: safePage,
    pages: Math.ceil(total / safeLimit),

    summary: {
      total,
      matched,
      unmatched,
      reviewRequired,
    },
  });
});

export const permitSummary = asyncHandler(async (req, res) => {
  const [
    pendingPermits,
    unmatchedClosures,
    matchedPermits,
    activeSafetyJobs,
  ] = await Promise.all([
    OperatorPermit.countDocuments({
      status: "PENDING_CLOSURE",
    }),

    SapClosure.countDocuments({
      matchStatus: "UNMATCHED_CLOSURE",
    }),

    OperatorPermit.countDocuments({
      status: "MATCHED",
    }),

    0,
  ]);

  res.json({
    pendingPermits,
    unmatchedClosures,
    matchedPermits,
    activeSafetyJobs,
  });
});
