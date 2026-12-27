import { useState, type FormEvent } from 'react';
import { MapPin } from 'lucide-react';
import { toast } from 'react-toastify';
import profile1 from '../../imgs/profile1.jpg';
import MemberLink from '../../shared/components/MemberLink';
import { applyToJob, deleteJob, errorMessage, getApplicants, setJobOpen, withdrawApplication } from '../../shared/config/api';
import type { Applicant, Job } from '../../shared/interfaces/register.interface';
import { timeAgo } from '../../shared/utils/timeAgo';

const quietButton = 'px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 border border-slate-700 hover:border-slate-500 transition-colors disabled:opacity-50';
const mainButton = 'px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors disabled:opacity-50';

interface JobCardProps {
  job: Job;
  onChange: (job: Job) => void;
  onDelete: () => void;
}

export default function JobCard({ job, onChange, onDelete }: JobCardProps) {
  const [applying, setApplying] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [applicants, setApplicants] = useState<Applicant[] | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleApply = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      await applyToJob(job.id, note);
      onChange({ ...job, applied: true });
      setApplying(false);
      setNote('');
      toast.success(`Application sent to ${job.company}`);
    });
  };

  const handleWithdraw = () => {
    if (!window.confirm('Withdraw your application?')) return;
    run(async () => {
      await withdrawApplication(job.id);
      onChange({ ...job, applied: false });
    });
  };

  const handleDelete = () => {
    if (!window.confirm('Delete this job and its applications? This cannot be undone.')) return;
    run(async () => {
      await deleteJob(job.id);
      onDelete();
    });
  };

  const toggleApplicants = () => {
    if (applicants) return setApplicants(null);
    run(async () => setApplicants((await getApplicants(job.id)).data.applicants));
  };

  return (
    <article className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-4">
      <div>
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-50">{job.title}</h2>
          {!job.isOpen && <span className="text-xs font-semibold text-slate-400 bg-slate-800 rounded-lg px-2.5 py-1">Closed</span>}
        </div>
        <p className="text-sm text-slate-300">{job.company}</p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-slate-500">
          <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
          <span>{job.type}</span>
          <span>{job.workplace}</span>
          <span>Posted {timeAgo(job.createdAt)} by <MemberLink id={job.postedBy.id} className="text-indigo-400">{job.postedBy.name}</MemberLink></span>
        </p>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap break-words">{job.description}</p>

      <div className="flex flex-wrap items-center gap-2">
        {job.isMine ? (
          <>
            <button type="button" disabled={busy} onClick={toggleApplicants} aria-expanded={Boolean(applicants)} className={mainButton}>
              {applicants ? 'Hide' : 'View'} applicants ({job.applicantCount})
            </button>
            <button type="button" disabled={busy} onClick={() => run(async () => onChange((await setJobOpen(job.id, !job.isOpen)).data.job))} className={quietButton}>
              {job.isOpen ? 'Close job' : 'Reopen job'}
            </button>
            <button type="button" disabled={busy} onClick={handleDelete} className={`${quietButton} hover:text-red-400`}>Delete</button>
          </>
        ) : job.applied ? (
          <>
            <span className="text-xs font-semibold text-emerald-400">Applied</span>
            <button type="button" disabled={busy} onClick={handleWithdraw} className={quietButton}>Withdraw</button>
          </>
        ) : (
          job.isOpen && !applying && <button type="button" onClick={() => setApplying(true)} className={mainButton}>Apply</button>
        )}
      </div>

      {applying && !job.applied && (
        <form onSubmit={handleApply} className="space-y-3">
          <label className="block text-xs font-semibold text-slate-400">
            Note to {job.postedBy.name} (optional)
            <textarea autoFocus rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1.5 w-full resize-y bg-slate-950/50 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none" />
          </label>
          <p className="text-xs text-slate-500">They will see your public profile and this note.</p>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className={mainButton}>Send application</button>
            <button type="button" onClick={() => setApplying(false)} className={quietButton}>Cancel</button>
          </div>
        </form>
      )}

      {applicants && (
        <ul className="border-t border-slate-800/80 divide-y divide-slate-800/80">
          {applicants.length === 0 && <li className="pt-4 text-sm text-slate-500">No applications yet.</li>}
          {applicants.map(a => (
            <li key={a.id} className="flex gap-3 py-4">
              <img src={a.avatar || profile1} alt="" className="w-10 h-10 rounded-full object-cover" />
              <div className="min-w-0">
                <MemberLink id={a.id} className="text-sm font-bold text-slate-200">{a.name}</MemberLink>
                <p className="text-xs text-slate-500">{[a.title, `applied ${timeAgo(a.createdAt)}`].filter(Boolean).join(' · ')}</p>
                {a.note && <p className="mt-1.5 text-sm text-slate-300 whitespace-pre-wrap break-words">{a.note}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
