import ActiveHighRiskJob from '../models/ActiveHighRiskJob.js';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { normalizeReference } from '../utils/normalize.js';
import { writeAudit } from '../services/audit.js';

const jobSchema = z.object({
  permitNumber: z.string().min(1).max(80),
  equipmentTag: z.string().min(1).max(80),
  jobType: z.string().max(120).optional(),
  area: z.string().max(80).optional()
});

export const signInHighRiskJob = asyncHandler(async (req, res) => {
  const data = jobSchema.parse(req.body);
  const permitKey = normalizeReference(data.permitNumber);
  const job = await ActiveHighRiskJob.create({
    ...data, permitKey, signedInBy: req.user._id, status: 'ACTIVE'
  });
  await writeAudit(req, 'HIGH_RISK_JOB_SIGNED_IN', 'ActiveHighRiskJob', job._id, {
    permitNumber: job.permitNumber, equipmentTag: job.equipmentTag
  });
  req.app.get('io').to('safety-personnel').emit('safety:job-created', job);
  req.app.get('io').to('safety-personnel').emit('safety:active-count', {
    count: await ActiveHighRiskJob.countDocuments({ status: 'ACTIVE' })
  });
  res.status(201).json({ job });
});

export const signOutHighRiskJob = asyncHandler(async (req, res) => {
  const data = jobSchema.pick({ permitNumber: true, equipmentTag: true }).parse(req.body);
  const job = await ActiveHighRiskJob.findOne({
    permitKey: normalizeReference(data.permitNumber),
    equipmentTag: data.equipmentTag.trim().toUpperCase(),
    status: 'ACTIVE'
  });
  if (!job) return res.status(404).json({ message: 'No active job matches that permit number and equipment tag.' });
  job.status = 'SIGNED_OUT';
  job.signedOutAt = new Date();
  job.signedOutBy = req.user._id;
  await job.save();
  await writeAudit(req, 'HIGH_RISK_JOB_SIGNED_OUT', 'ActiveHighRiskJob', job._id, {});
  req.app.get('io').to('safety-personnel').emit('safety:job-signed-out', { id: job._id });
  req.app.get('io').to('safety-personnel').emit('safety:active-count', {
    count: await ActiveHighRiskJob.countDocuments({ status: 'ACTIVE' })
  });
  res.json({ job });
});

export const listActiveHighRiskJobs = asyncHandler(async (req, res) => {
  const jobs = await ActiveHighRiskJob.find({ status: 'ACTIVE' }).sort({ signedInAt: -1 });
  res.json({ jobs, count: jobs.length });
});

export const safetyHistory = asyncHandler(async (req, res) => {
  const jobs = await ActiveHighRiskJob.find({ status: 'SIGNED_OUT' })
    .sort({ signedOutAt: -1 }).limit(100);
  res.json({ jobs });
});
