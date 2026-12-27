import { useCallback, useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { errorMessage, getJobs, type JobView } from '../../shared/config/api';
import type { Job } from '../../shared/interfaces/register.interface';
import JobCard from './job-card';
import JobForm, { JOB_TYPES, WORKPLACES } from './job-form';

const VIEWS: { id: JobView; label: string; empty: string }[] = [
  { id: 'all', label: 'All jobs', empty: 'No open jobs match your search.' },
  { id: 'applied', label: 'Applied', empty: 'Jobs you apply to will show up here.' },
  { id: 'posted', label: 'My postings', empty: 'You have not posted a job yet.' },
];
const selectClass = 'bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-indigo-500';

export default function Jobs() {
  // The tab lives in the address, so notifications can link straight to it.
  const [params, setParams] = useSearchParams();
  const view = VIEWS.find(v => v.id === params.get('view')) ?? VIEWS[0];
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [workplace, setWorkplace] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const load = useCallback(async (from: string | null, signal?: AbortSignal) => {
    setLoading(true);
    try {
      const { data } = await getJobs({ view: view.id, search, type, workplace, cursor: from }, signal);
      setJobs(prev => (from ? [...prev, ...data.jobs] : data.jobs));
      setCursor(data.nextCursor);
      setLoading(false);
    } catch (error) {
      if (signal?.aborted) return; // a newer search is already loading
      toast.error(errorMessage(error), { toastId: 'jobs' });
      setLoading(false);
    }
  }, [view.id, search, type, workplace]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => load(null, controller.signal), 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load]);

  const showView = (id: JobView) => {
    setJobs([]);
    setLoading(true);
    setParams(id === 'all' ? {} : { view: id });
  };

  const handlePosted = (job: Job) => {
    setPosting(false);
    toast.success('Job posted');
    if (view.id === 'applied') showView('posted');
    else setJobs(prev => [job, ...prev]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-50">Jobs</h1>
        <button type="button" onClick={() => setPosting(prev => !prev)} aria-expanded={posting} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all">
          <Plus className="h-4 w-4" /> Post a job
        </button>
      </div>

      {posting && <JobForm onPosted={handlePosted} onCancel={() => setPosting(false)} />}

      <div className="flex gap-1 border-b border-slate-800/80">
        {VIEWS.map(v => (
          <button key={v.id} type="button" aria-pressed={v.id === view.id} onClick={() => v.id !== view.id && showView(v.id)} className={`px-4 py-2.5 -mb-px text-sm font-medium border-b-2 transition-colors ${v.id === view.id ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            {v.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input aria-label="Search jobs" placeholder="Search by title, company or location..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none" />
        </div>
        <select aria-label="Job type" value={type} onChange={(e) => setType(e.target.value)} className={selectClass}>
          <option value="">Any type</option>
          {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
        <select aria-label="Workplace" value={workplace} onChange={(e) => setWorkplace(e.target.value)} className={selectClass}>
          <option value="">Any workplace</option>
          {WORKPLACES.map(w => <option key={w}>{w}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        {jobs.map(job => (
          <JobCard
            key={job.id}
            job={job}
            onChange={updated => setJobs(prev => prev.map(j => (j.id === updated.id ? updated : j)))}
            onDelete={() => setJobs(prev => prev.filter(j => j.id !== job.id))}
          />
        ))}
      </div>
      {loading && <p className="text-center text-sm text-slate-500">Loading jobs...</p>}
      {!loading && jobs.length === 0 && <p className="text-center text-sm text-slate-500 py-10">{view.empty}</p>}
      {!loading && cursor && (
        <button type="button" onClick={() => load(cursor)} className="block mx-auto text-sm font-semibold text-indigo-400 hover:underline">Show more jobs</button>
      )}
    </div>
  );
}
