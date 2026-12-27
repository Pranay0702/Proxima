import { Award, Briefcase, Mail, MapPin, Phone, Users } from 'lucide-react';
import type { User1 } from '../interfaces/register.interface';

// Email and phone only show on your own profile: the server never sends them for others.
export default function ProfileDetails({ user }: { user: User1 }) {
    const count = user.connectionCount ?? 0;

    return (
        <div className="space-y-6">
            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-8 shadow-xl">
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-50 mb-1">{user.username}</h1>
                <p className="text-sm text-slate-400 mb-4 font-medium">{[user.jobTitle, user.company].filter(Boolean).join(' at ')}</p>

                <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 mb-6 border-b border-slate-850/80 pb-6">
                    <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-slate-600" />
                        <span>{user.location || 'No location provided'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Users size={14} className="text-slate-600" />
                        <span>{count} {count === 1 ? 'connection' : 'connections'}</span>
                    </div>
                    {user.email && (
                        <div className="flex items-center gap-2">
                            <Mail size={14} className="text-slate-600" />
                            <span>{user.email}</span>
                        </div>
                    )}
                    {user.phone && (
                        <div className="flex items-center gap-2">
                            <Phone size={14} className="text-slate-600" />
                            <span>{user.phone}</span>
                        </div>
                    )}
                </div>

                <div className="space-y-3 mb-6 border-b border-slate-850/80 pb-6">
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">About</h3>
                    <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-wrap break-words">{user.description || 'Nothing here yet.'}</p>
                </div>

                <div className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                        {user.skills && user.skills.length > 0 ? (
                            user.skills.map((skill, index) => (
                                <span key={index} className="text-xs bg-slate-950/60 border border-slate-850/80 text-slate-300 rounded-xl px-3 py-1.5 font-medium">{skill}</span>
                            ))
                        ) : (
                            <span className="text-xs text-slate-500">No skills listed yet.</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-8 shadow-xl">
                <h3 className="flex items-center gap-2.5 text-xs font-bold text-slate-300 uppercase tracking-wider mb-6 pb-2 border-b border-slate-850/60">
                    <Briefcase size={16} className="text-indigo-400" />
                    <span>Experience</span>
                </h3>
                <div className="space-y-6">
                    {user.experience.length > 0 ? user.experience.map(exp => (
                        <div key={exp.id} className="border-l-2 border-slate-800 pl-6 relative space-y-1">
                            <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-indigo-500/50 border border-indigo-400" />
                            <h4 className="text-sm font-bold text-slate-200">{exp.title}</h4>
                            <p className="text-xs text-indigo-400 font-semibold">{exp.company}</p>
                            <p className="text-[10px] text-slate-500">{exp.duration}</p>
                            <p className="text-xs text-slate-400 leading-relaxed mt-1.5">{exp.description}</p>
                        </div>
                    )) : <p className="text-xs text-slate-500">No experience added yet.</p>}
                </div>
            </div>

            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-8 shadow-xl">
                <h3 className="flex items-center gap-2.5 text-xs font-bold text-slate-300 uppercase tracking-wider mb-6 pb-2 border-b border-slate-850/60">
                    <Award size={16} className="text-indigo-400" />
                    <span>Education</span>
                </h3>
                <div className="space-y-6">
                    {user.education.length > 0 ? user.education.map(edu => (
                        <div key={edu.id} className="border-l-2 border-slate-800 pl-6 relative space-y-1">
                            <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-indigo-500/50 border border-indigo-400" />
                            <h4 className="text-sm font-bold text-slate-200">{edu.degree}</h4>
                            <p className="text-xs text-indigo-400 font-semibold">{edu.institution}</p>
                            <p className="text-[10px] text-slate-500">{edu.year}</p>
                        </div>
                    )) : <p className="text-xs text-slate-500">No education records.</p>}
                </div>
            </div>
        </div>
    );
}
