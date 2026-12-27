import profile1 from '../../imgs/profile1.jpg';
import { useEffect, useState } from "react";
import type { ConnectionStatus, User1 } from "../../shared/interfaces/register.interface";
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { errorMessage, getUsers } from '../../shared/config/api';
import ConnectButton from '../../shared/components/ConnectButton';
import MemberLink from '../../shared/components/MemberLink';
import { ArrowLeft, Building, Filter, MapPin, Search, Calendar, GraduationCap, Briefcase } from 'lucide-react';
import { useSearch } from '../../shared/context/SearchContext.tsx';

export default function Network() {
    const [users, setUsers] = useState<User1[]>([]);
    const { searchTerm, setSearchTerm } = useSearch();
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
    const [locationFilter, setLocationFilter] = useState("");
    const [industryFilter, setIndustryFilter] = useState("");
    const [experienceFilter, setExperienceFilter] = useState("");

    // Waits for a pause in typing, and drops replies to searches that are out of date.
    useEffect(() => {
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const res = await getUsers({
                    search: searchTerm,
                    location: locationFilter,
                    industry: industryFilter,
                    experience: experienceFilter,
                }, controller.signal);
                setUsers(res.data.users);
            } catch (error) {
                if (!controller.signal.aborted) toast.error(errorMessage(error), { toastId: "network" });
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 250);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [searchTerm, locationFilter, industryFilter, experienceFilter]);

    const handleConnectionChange = (userId: string, connectionStatus: ConnectionStatus) => {
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, connectionStatus } : u));
    };

    const clearFilter = () => {
        setLocationFilter("");
        setIndustryFilter("");
        setExperienceFilter("");
    };
    
    const onBack = () => {
        navigate(-1);
    };
    
    return (
        <div className="space-y-6">
            {/* Header bar */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors">
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back</span>
                    </button>
                    <h1 className="text-xl font-bold text-white">Network</h1>
                </div>
                <span className="text-xs text-indigo-400 font-medium">{users.length} professionals found</span>
            </div>

            {/* Search Section */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl">
                <div className="relative flex items-center gap-3">
                    <Search className="absolute left-4 h-4 w-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search users by name, title, company, or skills..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 bg-slate-950/50 border border-slate-850 hover:border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none"
                    />
                    <button 
                        onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
                        className={`flex items-center gap-2 bg-slate-850 hover:bg-slate-800 text-slate-300 font-medium text-xs rounded-xl px-4 py-3 border border-slate-800/80 transition-all ${
                            showAdvancedSearch ? 'bg-indigo-600/25 text-indigo-400 border-indigo-500/30' : ''
                        }`}
                    > 
                        <Filter className="h-4 w-4" /> 
                        <span>Advanced</span>
                    </button>
                </div>

                {showAdvancedSearch && (
                    <div className="mt-4 pt-4 border-t border-slate-850/60 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                                <MapPin size={12} className="text-slate-500" />
                                <span>Location</span>
                            </label>
                            <input 
                                type="text"
                                placeholder="City, State"
                                value={locationFilter}
                                onChange={(e) => setLocationFilter(e.target.value)}
                                className="bg-slate-950/50 border border-slate-850 hover:border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-3.5 py-2.5 text-xs text-slate-300 transition-all outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                                <Building size={12} className="text-slate-500" />
                                <span>Industry / Company</span>
                            </label>
                            <input 
                                type="text"
                                placeholder="e.g. Technology, Finance"
                                value={industryFilter}
                                onChange={(e) => setIndustryFilter(e.target.value)}
                                className="bg-slate-950/50 border border-slate-850 hover:border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-3.5 py-2.5 text-xs text-slate-300 transition-all outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                                <Calendar size={12} className="text-slate-500" />
                                <span>Experience / Role</span>
                            </label>
                            <input 
                                type="text"
                                placeholder="e.g. Developer, Manager"
                                value={experienceFilter}
                                onChange={(e) => setExperienceFilter(e.target.value)}
                                className="bg-slate-950/50 border border-slate-850 hover:border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-3.5 py-2.5 text-xs text-slate-300 transition-all outline-none"
                            />
                        </div>
                        <div className="md:col-span-3 text-right">
                            <button onClick={clearFilter} className="text-xs text-slate-500 hover:text-slate-300 transition-colors font-medium">
                                Clear All Filters
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Grid display */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map((user) => (
                    <div key={user._id} className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:border-slate-700/60 transition-all group flex flex-col">
                        <div className="h-16 bg-gradient-to-r from-indigo-900/20 to-purple-900/20 border-b border-slate-850/60" />

                        <div className="relative -mt-10 px-6 flex justify-between items-end">
                            <img src={user.profileImage || profile1} alt={user.username} className="w-20 h-20 rounded-full object-cover border-4 border-[#070913] group-hover:border-indigo-500/50 transition-all" />
                        </div>

                        <div className="p-6 pt-3 flex-1 flex flex-col justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-white mb-0.5"><MemberLink id={user._id}>{user.username}</MemberLink></h3>
                                <p className="text-xs text-slate-400 mb-2 font-medium">{user.jobTitle}</p>
                                
                                <div className="space-y-1.5 text-xs text-slate-500 my-4">
                                    <p className="flex items-center gap-2">
                                        <Building size={14} className="text-slate-600 flex-shrink-0" />
                                        <span className="truncate">{user.company || 'Independent'}</span>
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <MapPin size={14} className="text-slate-600 flex-shrink-0" />
                                        <span className="truncate">{user.location || 'Location not set'}</span>
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <GraduationCap size={14} className="text-slate-600 flex-shrink-0" />
                                        <span className="truncate">{user.description || 'No description provided'}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Briefcase size={14} className="text-slate-600 flex-shrink-0" />
                                        <span className="truncate">
                                            {user.experience && user.experience.length > 0
                                                ? `${user.experience[0].duration} experience`
                                                : "No experience listed"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 mt-auto">
                                <div className="flex flex-wrap gap-1.5 pt-2">
                                    {user.skills?.slice(0, 3).map((skill, index) => (
                                        <span key={index} className="text-[10px] bg-slate-950/50 border border-slate-850 text-slate-400 rounded-lg px-2 py-1">{skill}</span>
                                    ))}
                                    {user.skills && user.skills.length > 3 && (
                                        <span className="text-[10px] text-slate-500 font-semibold px-1 py-1">+{user.skills.length - 3} more</span>
                                    )}
                                </div>
                                <ConnectButton user={user} onChange={handleConnectionChange} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {users.length === 0 && (
                <div className="text-center py-12 text-slate-500">
                    {loading ? 'Loading...' : 'No professionals found matching your search.'}
                </div>
            )}
        </div>
    );
}