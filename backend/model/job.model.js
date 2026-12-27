import mongoose from 'mongoose';

export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];
export const WORKPLACES = ['On-site', 'Hybrid', 'Remote'];

const text = (maxlength) => ({ type: String, required: true, trim: true, maxlength });

const jobSchema = new mongoose.Schema({
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: text(120),
  company: text(120),
  location: text(120),
  type: { type: String, enum: JOB_TYPES, required: true },
  workplace: { type: String, enum: WORKPLACES, required: true },
  description: text(5000),
  isOpen: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

jobSchema.index({ createdAt: -1, _id: -1 });

export default mongoose.model('Job', jobSchema);
