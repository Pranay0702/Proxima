import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { getLanding } from "../../shared/config/api";
import PublicFooter from "../../shared/components/PublicFooter";
import PublicHeader, { isLoggedIn } from "../../shared/components/PublicHeader";
import type { LandingData } from "../../shared/interfaces/register.interface";
import { timeAgo } from "../../shared/utils/timeAgo";
import ScrollMorphHero from "./scroll-morph-hero";

const FEATURES = [
    ["Share what you are working on", "Post an update or a photo, and talk about it with the people who care."],
    ["Build a network you know", "Send requests, accept the ones you want, and see what your connections do."],
    ["Talk in real time", "Messages arrive the moment they are sent, with typing and seen indicators."],
    ["Find work, or find people", "Apply to a job with a short note, or post your own and review applicants."],
];

export default function Landing() {
    const [data, setData] = useState<LandingData | null>(null);
    const [status, setStatus] = useState("");

    useEffect(() => {
        // Free hosting puts the server to sleep, and waking it takes up to a minute.
        const timer = setTimeout(() => setStatus("Waking up the server, this can take a minute..."), 3000);
        getLanding()
            .then(res => {
                setData(res.data);
                setStatus("");
            })
            .catch(() => setStatus("Cannot reach the server right now. Please try again shortly."))
            .finally(() => clearTimeout(timer));
        return () => clearTimeout(timer);
    }, []);

    const jobLink = isLoggedIn() ? "/jobs" : "/login";

    return (
        <div className="min-h-screen bg-canvas text-slate-100">
            <PublicHeader />
            {status && (
                <p role="status" className="fixed top-20 inset-x-4 z-40 text-center text-sm text-slate-400">{status}</p>
            )}

            <main>
                <div className="pt-16 h-[100svh]">
                    <ScrollMorphHero data={data} />
                </div>

                <section className="border-t border-slate-800/80">
                    <div className="max-w-6xl mx-auto px-4 py-20 md:py-28 grid md:grid-cols-[1fr_2fr] gap-10 md:gap-16">
                        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-50">What you can do here</h2>
                        <dl className="divide-y divide-slate-800/80">
                            {FEATURES.map(([title, text]) => (
                                <div key={title} className="py-6 first:pt-0 last:pb-0">
                                    <dt className="text-xl font-medium text-slate-100">{title}</dt>
                                    <dd className="mt-2 text-slate-400 max-w-prose">{text}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                {data && data.jobs.length > 0 && (
                    <section className="bg-slate-900 border-y border-slate-800/80">
                        <div className="max-w-6xl mx-auto px-4 py-20 md:py-28">
                            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-50">Open right now</h2>
                                <Link to={jobLink} className="text-sm font-semibold text-indigo-400 hover:underline">
                                    See all {data.jobCount} {data.jobCount === 1 ? "job" : "jobs"}
                                </Link>
                            </div>
                            <ul className="divide-y divide-slate-800/80 border-t border-slate-800/80">
                                {data.jobs.map(job => (
                                    <li key={job.id}>
                                        <Link to={jobLink} className="grid sm:grid-cols-[2fr_1.5fr_auto] gap-x-6 gap-y-1 py-5 group">
                                            <span>
                                                <span className="block text-lg font-medium text-slate-100 group-hover:text-indigo-400 transition-colors">{job.title}</span>
                                                <span className="text-sm text-slate-400">{job.company}</span>
                                            </span>
                                            <span className="text-sm text-slate-400 sm:self-center">
                                                <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                                                {job.type}, {job.workplace.toLowerCase()}
                                            </span>
                                            <span className="text-sm text-slate-500 sm:self-center">{timeAgo(job.createdAt)}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>
                )}

                {!isLoggedIn() && (
                    <section className="max-w-6xl mx-auto px-4 py-20 md:py-28">
                        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-slate-50 max-w-2xl">Your next colleague might already be here.</h2>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/register" className="px-6 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors">Create your profile</Link>
                            <Link to="/about" className="px-6 py-3 rounded-xl font-semibold text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors">Learn more</Link>
                        </div>
                    </section>
                )}
            </main>
            <PublicFooter />
        </div>
    );
}
