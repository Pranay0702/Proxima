import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { getLanding } from "../../shared/config/api";
import DemoButton from "../../shared/components/DemoButton";
import type { LandingData } from "../../shared/interfaces/register.interface";
import ScrollMorphHero from "./scroll-morph-hero";

export default function Landing() {
    const token = localStorage.getItem("token");
    const currentUser = localStorage.getItem("currentUser");
    const isLoggedIn = token && currentUser;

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

    return (
        <div className="min-h-screen bg-[#070913] text-slate-100 flex flex-col font-sans relative">
            {/* Header */}
            <header className="fixed top-0 left-0 w-full z-50 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-indigo-400">
                        <Compass className="h-6 w-6 animate-pulse" />
                        <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Proxima</span>
                    </div>
                    <nav className="flex items-center gap-3">
                        {isLoggedIn ? (
                            <Link to="/home" className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/20 no-underline">
                                Go to Feed
                            </Link>
                        ) : (
                            <>
                                <DemoButton className="hidden sm:block px-4 py-2 rounded-xl text-sm font-medium text-indigo-300 hover:text-indigo-200 transition-all disabled:opacity-50" />
                                <Link to="/login" className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-slate-100 hover:bg-slate-900/60 border border-slate-800 transition-all no-underline">
                                    Sign In
                                </Link>
                                <Link to="/register" className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/20 no-underline">
                                    Join Now
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            {status && (
                <p role="status" className="fixed top-20 inset-x-4 z-40 text-center text-sm text-slate-400">{status}</p>
            )}

            {/* Scroll Morph Hero Container */}
            <main className="h-[calc(100vh-3.5rem)] pt-16">
                <ScrollMorphHero data={data} />
            </main>

            {/* Bottom Footer Overlay */}
            <div className="w-full border-t border-slate-800/50 bg-slate-950/40 py-4 text-center text-xs text-slate-500">
                <div className="max-w-7xl mx-auto px-4">
                    <span>© {new Date().getFullYear()} Proxima. Crafted for developers & professionals.</span>
                </div>
            </div>
        </div>
    );
}
