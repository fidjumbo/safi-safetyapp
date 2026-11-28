
import OperatorPermit from "../models/OperatorPermit.js";
import SapClosure from "../models/SapClosure.js";
import { normalizeReference } from "../utils/normalize.js";
import { writeAudit } from "./audit.js";
import mongoose from "mongoose";

function conflict(message) {
  const error = new Error(message);
  error.statusCode = 409;
  return error;
}

/**
 * One unique job is identified by permit number + area.
 *
 * Multiple daily OperatorPermit records can reference one SapClosure.
 * Every daily submission remains an independent record.
 */

export async function createOperatorPermit(req, data) {
  const permitKey = normalizeReference(data.permitNumber);
  const now = new Date();

  const session = await mongoose.startSession();
  let permit;

  try {
    await session.withTransaction(async () => {
      const closure = await SapClosure.findOne({
        permitKey,
        area: data.area,
      }).session(session);

      const canMatch =
        closure &&
        ["MATCHED", "UNMATCHED_CLOSURE"].includes(closure.matchStatus);

      const needsReview =
        closure && closure.matchStatus === "REVIEW_REQUIRED";

      const created = await OperatorPermit.create(
        [
          {
            ...data,
            permitKey,
            submittedBy: req.user._id,
            status: canMatch
              ? "MATCHED"
              : needsReview
                ? "REVIEW_REQUIRED"
                : "PENDING_CLOSURE",
            matchedClosure: canMatch ? closure._id : null,
            matchedAt: canMatch ? now : null,
          },
        ],
        { session },
      );

      permit = created[0];

      if (closure?.matchStatus === "UNMATCHED_CLOSURE") {
        // Match every previously submitted daily record for this job.
        await OperatorPermit.updateMany(
          {
            permitKey,
            area: data.area,
            status: "PENDING_CLOSURE",
          },
          {
            $set: {
              status: "MATCHED",
              matchedClosure: closure._id,
              matchedAt: now,
            },
          },
          { session },
        );

        closure.matchStatus = "MATCHED";
        closure.matchedPermit = permit._id;
        closure.matchedAt = now;

        await closure.save({ session });
      }
    });
  } finally {
    await session.endSession();
  }

  await writeAudit(
    req,
    "OPERATOR_PERMIT_CREATED",
    "OperatorPermit",
    permit._id,
    {
      permitNumber: permit.permitNumber,
      area: permit.area,
      status: permit.status,
      matched: permit.status === "MATCHED",
    },
  );

  return permit;
}

export async function createSapClosure(req, data) {
  const permitKey = normalizeReference(data.permitNumber);
  const now = new Date();

  const session = await mongoose.startSession();
  let closure;

  try {
    await session.withTransaction(async () => {
      // A job must not receive a second SAP closure record.
      const existingClosure = await SapClosure.findOne({
        permitKey,
        area: data.area,
      }).session(session);

      if (existingClosure) {
        throw conflict(
          "A SAP closure has already been recorded for this permit number and area.",
        );
      }

      // Find every pending daily submission for this job.
      const permits = await OperatorPermit.find({
        permitKey,
        area: data.area,
        status: "PENDING_CLOSURE",
      })
        .sort({ submittedAt: 1 })
        .session(session);

      const created = await SapClosure.create(
        [
          {
            ...data,
            permitKey,
            enteredBy: req.user._id,
            matchStatus: permits.length
              ? "MATCHED"
              : "UNMATCHED_CLOSURE",
            matchedPermit: permits[0]?._id || null,
            matchedAt: permits.length ? now : null,
          },
        ],
        { session },
      );

      closure = created[0];

      if (permits.length) {
        // All daily records become matched to this single closure.
        await OperatorPermit.updateMany(
          {
            permitKey,
            area: data.area,
            status: "PENDING_CLOSURE",
          },
          {
            $set: {
              status: "MATCHED",
              matchedClosure: closure._id,
              matchedAt: now,
            },
          },
          { session },
        );
      }
    });
  } finally {
    await session.endSession();
  }

  await writeAudit(
    req,
    "SAP_CLOSURE_CREATED",
    "SapClosure",
    closure._id,
    {
      permitNumber: closure.permitNumber,
      area: closure.area,
      matchStatus: closure.matchStatus,
    },
  );

  return closure;
}
