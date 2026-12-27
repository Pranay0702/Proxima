import Application from '../model/application.model.js';
import Job, { JOB_TYPES, WORKPLACES } from '../model/job.model.js';
import { notify } from '../model/notification.model.js';
import { isDuplicateKeyError, searchRegex, toPublicUrl } from '../utils/format.js';
import { beforeCursor, NEWEST_FIRST, toPage } from '../utils/pagination.js';

const PAGE_SIZE = 10;
const FIELDS = ['title', 'company', 'location', 'type', 'workplace', 'description'];
const queryText = (value) => (typeof value === 'string' ? value.trim() : '');

async function formatJobs(jobs, userId) {
  const ids = jobs.map((job) => job._id);
  const [applied, counts] = await Promise.all([
    Application.find({ job: { $in: ids }, applicant: userId }).distinct('job'),
    Application.aggregate([{ $match: { job: { $in: ids } } }, { $group: { _id: '$job', count: { $sum: 1 } } }]),
  ]);
  const appliedTo = new Set(applied.map(String));
  const countByJob = new Map(counts.map((c) => [String(c._id), c.count]));
  return jobs.map((job) => {
    const isMine = String(job.postedBy?._id) === userId;
    return {
      id: job._id,
      ...Object.fromEntries(FIELDS.map((field) => [field, job[field]])),
      isOpen: job.isOpen,
      createdAt: job.createdAt,
      postedBy: { id: job.postedBy?._id ?? null, name: job.postedBy?.username ?? 'Deleted User' },
      isMine,
      applied: appliedTo.has(String(job._id)),
      // Only the person hiring sees how many people applied.
      applicantCount: isMine ? countByJob.get(String(job._id)) ?? 0 : null,
    };
  });
}

// ?view=posted or ?view=applied lists the member's own jobs, including closed ones.
export async function getJobs(req, res) {
  const { view, type, workplace, cursor } = req.query;
  const search = queryText(req.query.search);
  const conditions = [beforeCursor(cursor)];

  if (view === 'posted') conditions.push({ postedBy: req.user.id });
  else if (view === 'applied') {
    conditions.push({ _id: { $in: await Application.find({ applicant: req.user.id }).distinct('job') } });
  } else conditions.push({ isOpen: true });

  if (search) {
    const regex = searchRegex(search);
    conditions.push({ $or: ['title', 'company', 'location', 'description'].map((field) => ({ [field]: regex })) });
  }
  if (JOB_TYPES.includes(type)) conditions.push({ type });
  if (WORKPLACES.includes(workplace)) conditions.push({ workplace });

  const found = await Job.find({ $and: conditions })
    .sort(NEWEST_FIRST)
    .limit(PAGE_SIZE + 1)
    .populate('postedBy', 'username');
  const { page, nextCursor } = toPage(found, PAGE_SIZE);
  res.json({ jobs: await formatJobs(page, req.user.id), nextCursor });
}

export async function createJob(req, res) {
  const fields = Object.fromEntries(FIELDS.map((field) => [field, queryText(req.body?.[field])]));
  const missing = FIELDS.find((field) => !fields[field]);
  if (missing) return res.status(400).json({ message: `Please fill in the ${missing}` });
  const job = await Job.create({ ...fields, postedBy: req.user.id });
  await job.populate('postedBy', 'username');
  res.status(201).json({ job: (await formatJobs([job], req.user.id))[0] });
}

export async function setJobOpen(req, res) {
  if (typeof req.body?.isOpen !== 'boolean') return res.status(400).json({ message: 'isOpen must be true or false' });
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, postedBy: req.user.id },
    { isOpen: req.body.isOpen },
    { returnDocument: 'after' },
  ).populate('postedBy', 'username');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ job: (await formatJobs([job], req.user.id))[0] });
}

export async function deleteJob(req, res) {
  const job = await Job.findOneAndDelete({ _id: req.params.id, postedBy: req.user.id });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  await Application.deleteMany({ job: job._id });
  res.json({ message: 'Job deleted' });
}

export async function applyToJob(req, res) {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (String(job.postedBy) === req.user.id) return res.status(400).json({ message: 'You cannot apply to your own job' });
  if (!job.isOpen) return res.status(400).json({ message: 'This job is no longer taking applications' });
  try {
    await Application.create({ job: job._id, applicant: req.user.id, note: queryText(req.body?.note) });
  } catch (e) {
    if (isDuplicateKeyError(e)) return res.status(409).json({ message: 'You already applied to this job' });
    throw e;
  }
  await notify({ user: job.postedBy, actor: req.user.id, type: 'application' });
  res.status(201).json({ applied: true });
}

export async function withdrawApplication(req, res) {
  await Application.deleteOne({ job: req.params.id, applicant: req.user.id });
  res.json({ applied: false });
}

export async function getApplicants(req, res) {
  if (!(await Job.exists({ _id: req.params.id, postedBy: req.user.id }))) {
    return res.status(404).json({ message: 'Job not found' });
  }
  const applications = await Application.find({ job: req.params.id })
    .sort(NEWEST_FIRST)
    .populate('applicant', 'username jobTitle profileImage');
  res.json({
    applicants: applications.filter((a) => a.applicant).map((a) => ({
      id: a.applicant._id,
      name: a.applicant.username,
      title: a.applicant.jobTitle ?? null,
      avatar: toPublicUrl(a.applicant.profileImage),
      note: a.note,
      createdAt: a.createdAt,
    })),
  });
}
