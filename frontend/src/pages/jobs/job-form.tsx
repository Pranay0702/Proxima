import { useState, type ChangeEvent, type FormEvent } from 'react';
import { toast } from 'react-toastify';
import { createJob, errorMessage } from '../../shared/config/api';
import type { Job, JobDraft } from '../../shared/interfaces/register.interface';

export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];
export const WORKPLACES = ['On-site', 'Hybrid', 'Remote'];

const fieldClass = 'mt-1.5 w-full bg-slate-950/50 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none';
const labelClass = 'block text-xs font-semibold text-slate-400';

interface JobFormProps {
  onPosted: (job: Job) => void;
  onCancel: () => void;
}

export default function JobForm({ onPosted, onCancel }: JobFormProps) {
  const [draft, setDraft] = useState<JobDraft>({
    title: '', company: '', location: '', type: JOB_TYPES[0], workplace: WORKPLACES[0], description: '',
  });
  const [saving, setSaving] = useState(false);

  const change = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setDraft(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await createJob(draft);
      onPosted(res.data.job);
    } catch (error) {
      toast.error(errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 grid sm:grid-cols-2 gap-4">
      <label className={`${labelClass} sm:col-span-2`}>Job title
        <input name="title" required maxLength={120} value={draft.title} onChange={change} className={fieldClass} />
      </label>
      <label className={labelClass}>Company
        <input name="company" required maxLength={120} value={draft.company} onChange={change} className={fieldClass} />
      </label>
      <label className={labelClass}>Location
        <input name="location" required maxLength={120} value={draft.location} onChange={change} className={fieldClass} />
      </label>
      <label className={labelClass}>Type
        <select name="type" value={draft.type} onChange={change} className={fieldClass}>
          {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className={labelClass}>Workplace
        <select name="workplace" value={draft.workplace} onChange={change} className={fieldClass}>
          {WORKPLACES.map(w => <option key={w}>{w}</option>)}
        </select>
      </label>
      <label className={`${labelClass} sm:col-span-2`}>Description
        <textarea name="description" required rows={5} maxLength={5000} value={draft.description} onChange={change} className={`${fieldClass} resize-y`} />
      </label>
      <div className="sm:col-span-2 flex justify-end gap-3 text-sm font-semibold">
        <button type="button" onClick={onCancel} className="px-4 py-2.5 rounded-xl text-slate-400 hover:text-slate-200">Cancel</button>
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50">{saving ? 'Posting...' : 'Publish job'}</button>
      </div>
    </form>
  );
}
