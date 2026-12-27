import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DemoButton from '../../shared/components/DemoButton';
import PublicFooter from '../../shared/components/PublicFooter';
import PublicHeader, { isLoggedIn } from '../../shared/components/PublicHeader';
import { getLanding } from '../../shared/config/api';
import type { LandingData } from '../../shared/interfaces/register.interface';

const STEPS = [
  { title: 'Set up your profile', text: 'Add your photo, skills, experience and education. This is what people see when they click your name.', to: '/profile', action: 'Open your profile' },
  { title: 'Find people you know', text: 'Search by name, skill, company or location, then send a connection request. You are connected once they accept.', to: '/network', action: 'Browse members' },
  { title: 'Join the conversation', text: 'Post updates with photos, like and comment. Your connections can also message you directly.', to: '/home', action: 'Go to the feed' },
  { title: 'Look for work', text: 'Filter jobs by type and workplace and apply with a short note. Hiring? Post a job and review applicants in the same place.', to: '/jobs', action: 'See open jobs' },
];

const QUESTIONS = [
  ['Who can see my email and phone number?', 'Only you. The server never sends them to other members.'],
  ['What can people see without an account?', 'The front page shows the name, job title and photo of the newest members, and the latest open jobs. Everything else needs a login.'],
  ['Who can message me?', 'Only people you are connected with. If you remove the connection, they can no longer write to you.'],
  ['Who sees my job applications?', 'Only the person who posted the job. You can withdraw an application at any time.'],
];

const STACK = [
  ['MongoDB', 'stores members, posts, messages and jobs'],
  ['Express and Node.js', 'run the API and check every request'],
  ['React', 'draws the pages you are looking at'],
  ['Socket.IO', 'delivers messages and notifications live'],
];

export default function About() {
  const [data, setData] = useState<LandingData | null>(null);
  const loggedIn = isLoggedIn();

  useEffect(() => {
    getLanding()
      .then(res => setData(res.data))
      .catch(error => console.error('Could not load the totals:', error));
  }, []);

  const totals = data && [
    [data.memberCount, 'members'],
    [data.connectionCount, 'connections'],
    [data.postCount, 'posts'],
    [data.jobCount, 'open jobs'],
  ];

  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      <PublicHeader />
      <main className="max-w-6xl mx-auto px-4 pt-32 pb-24 space-y-24">
        <section>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight text-slate-50 max-w-3xl">A professional network that stays simple.</h1>
          <p className="mt-6 text-lg text-slate-400 max-w-prose">Proxima brings your profile, your contacts, your conversations and your job search into one place.</p>
          {totals && (
            <dl className="mt-12 flex flex-wrap gap-x-14 gap-y-6">
              {totals.map(([count, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-slate-400">{label}</dt>
                  <dd className="text-4xl font-semibold text-slate-50 tabular-nums">{count}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-50">Getting started</h2>
          <ol className="mt-8 grid md:grid-cols-2 gap-x-16">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-5 py-7 border-t border-slate-800/80">
                <span className="text-2xl font-semibold text-indigo-400 tabular-nums">{i + 1}</span>
                <div>
                  <h3 className="text-xl font-medium text-slate-100">{step.title}</h3>
                  <p className="mt-2 text-slate-400">{step.text}</p>
                  {loggedIn && <Link to={step.to} className="inline-block mt-3 text-sm font-semibold text-indigo-400 hover:underline">{step.action}</Link>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid md:grid-cols-[1fr_2fr] gap-10 md:gap-16">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-50">Privacy questions</h2>
          <div className="divide-y divide-slate-800/80 border-y border-slate-800/80">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} className="group py-5">
                <summary className="cursor-pointer text-lg font-medium text-slate-100">{question}</summary>
                <p className="mt-3 text-slate-400 max-w-prose">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="grid md:grid-cols-[1fr_2fr] gap-10 md:gap-16">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-50">How it is built</h2>
          <div>
            <dl className="space-y-3">
              {STACK.map(([name, role]) => (
                <div key={name} className="flex flex-wrap gap-x-2">
                  <dt className="font-medium text-slate-100">{name}</dt>
                  <dd className="text-slate-400">{role}</dd>
                </div>
              ))}
            </dl>
            <a href="https://github.com/Pranay0702/Proxima" target="_blank" rel="noreferrer" className="inline-block mt-6 text-sm font-semibold text-indigo-400 hover:underline">Read the code and diagrams on GitHub</a>
          </div>
        </section>

        {!loggedIn && (
          <section className="flex flex-wrap items-center gap-3">
            <Link to="/register" className="px-6 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors">Create your profile</Link>
            <DemoButton className="px-6 py-3 rounded-xl font-semibold text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors disabled:opacity-50" />
          </section>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
