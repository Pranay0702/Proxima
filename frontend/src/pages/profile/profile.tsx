import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import profile1 from '../../imgs/profile1.jpg';
import cover1 from '../../imgs/cover1.png';
import { errorMessage, updateProfile } from "../../shared/config/api";
import { useLayout } from "../../shared/layouts/AuthLayout";
import type { User1 } from "../../shared/interfaces/register.interface";
import { ArrowLeft, Camera, Edit3, Plus, Save, X, Lock, EyeOff, Eye, MapPin, Mail, Phone, Briefcase, Award } from 'lucide-react';

interface EditUser extends Omit<User1, "profileImage" | "coverImage"> {
    profileImage?: string | File;
    coverImage?: string | File;
}

const inputClass = "w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 transition-all outline-none";

const EXPERIENCE_FIELDS = [
    ["title", "Title"],
    ["company", "Company"],
    ["duration", "Duration, e.g. 2022 - 2024"],
    ["description", "Description (optional)"],
] as const;

const EDUCATION_FIELDS = [
    ["degree", "Degree"],
    ["institution", "Institution"],
    ["year", "Year"],
] as const;

// Returns a URL for a picked file, released again when the file changes.
function useFilePreview(image: string | File | undefined) {
    const [preview, setPreview] = useState<string>();
    useEffect(() => {
        if (!(image instanceof File)) return setPreview(undefined);
        const url = URL.createObjectURL(image);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);
    return image instanceof File ? preview : image;
}

export default function Profile() {
    const { profile: user, setProfile: setUser } = useLayout();
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<EditUser | null>(null);
    const [newSkill, setNewSkill] = useState("");
    const [showPasswordChange, setShowPasswordChange] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
    const shown = isEditing ? editForm : user;
    const avatarSrc = useFilePreview(shown?.profileImage) || profile1;
    const coverSrc = useFilePreview(shown?.coverImage) || cover1;

    const onBack = () => navigate(-1);

    const startEditing = () => {
        setEditForm(user);
        setIsEditing(true);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!editForm) return;
        setEditForm({
            ...editForm,
            [e.target.name]: e.target.value,
        });
    };

    const handleAddSkill = () => {
        if (!editForm || !newSkill.trim()) return;
        if (editForm.skills?.includes(newSkill.trim())) return;
        setEditForm(prev => prev ? { ...prev, skills: [...(prev.skills || []), newSkill.trim()] } : prev);
        setNewSkill("");
    };

    const handleRemoveSkill = (skill: string) => {
        if (!editForm) return;
        setEditForm(prev => prev ? { ...prev, skills: (prev.skills || []).filter(s => s !== skill) } : prev);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setNewSkill("");
        setShowPasswordChange(false);
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    };

    const handleSave = async () => {
        if (!editForm) return;

        const incomplete = editForm.experience.some(x => !x.title.trim() || !x.company.trim() || !x.duration.trim())
            || editForm.education.some(x => !x.degree.trim() || !x.institution.trim() || !x.year.trim());
        if (incomplete) {
            toast.error("Fill in or remove the unfinished experience and education entries");
            return;
        }
        if (showPasswordChange) {
            if (!passwordForm.currentPassword) return void toast.error("Enter your current password");
            if (passwordForm.newPassword.length < 6) return void toast.error("New password must be at least 6 characters");
            if (passwordForm.newPassword !== passwordForm.confirmPassword) return void toast.error("Passwords do not match");
        }

        const formData = new FormData();
        for (const field of ["username", "email", "location", "jobTitle", "company", "phone", "description"] as const) {
            formData.append(field, editForm[field] ?? "");
        }
        for (const field of ["skills", "experience", "education"] as const) {
            formData.append(field, JSON.stringify(editForm[field]));
        }
        if (editForm.profileImage instanceof File) formData.append("profileImage", editForm.profileImage);
        if (editForm.coverImage instanceof File) formData.append("coverImage", editForm.coverImage);
        if (showPasswordChange) {
            formData.append("currentPassword", passwordForm.currentPassword);
            formData.append("password", passwordForm.newPassword);
        }

        setSaving(true);
        try {
            const res = await updateProfile(formData);
            setUser({ ...res.data.user, connectionCount: user?.connectionCount });
            handleCancel();
            toast.success("Profile updated");
        } catch (err) {
            toast.error(errorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const updateEntry = (list: "experience" | "education", id: string, field: string, value: string) => {
        setEditForm(prev => prev ? {
            ...prev,
            [list]: prev[list].map(entry => entry.id === id ? { ...entry, [field]: value } : entry),
        } : prev);
    };

    const removeEntry = (list: "experience" | "education", id: string) => {
        setEditForm(prev => prev ? { ...prev, [list]: prev[list].filter(entry => entry.id !== id) } : prev);
    };

    const addExperience = () => {
        setEditForm(prev => prev ? {
            ...prev,
            experience: [...prev.experience, { id: crypto.randomUUID(), title: "", company: "", duration: "", description: "" }],
        } : prev);
    };

    const addEducation = () => {
        setEditForm(prev => prev ? {
            ...prev,
            education: [...prev.education, { id: crypto.randomUUID(), degree: "", institution: "", year: "" }],
        } : prev);
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        if (file.size > MAX_FILE_SIZE) return void toast.error("File too large. Max 2MB.");
        setEditForm(prev => prev ? { ...prev, profileImage: file } : prev);
    };

    const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        if (file.size > MAX_FILE_SIZE) return void toast.error("File too large. Max 2MB.");
        setEditForm(prev => prev ? { ...prev, coverImage: file } : prev);
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPasswordForm({
            ...passwordForm,
            [e.target.name]: e.target.value,
        });
    };

    if (!user) return <div className="text-center py-12 text-slate-400">Loading...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-12">
            {/* Header bar */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                <button onClick={onBack} className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors">
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                </button>
                <div className="flex gap-3">
                    {isEditing ? (
                        <>
                            <button type="button" onClick={handleCancel} className="flex items-center gap-1.5 bg-slate-850 hover:bg-slate-805 text-slate-300 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-800 transition-all">
                                <X className="h-4.5 w-4.5" />
                                <span>Cancel</span>
                            </button>
                            <button type="button" onClick={handleSave} disabled={saving} className="disabled:opacity-50 flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-600/20">
                                <Save className="h-4.5 w-4.5" />
                                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                            </button>
                        </>
                    ) : (
                        <button type="button" onClick={startEditing} className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-600/20">
                            <Edit3 className="h-4 w-4" />
                            <span>Edit Profile</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Profile Content block */}
            <div className="space-y-6">
                {/* Cover Banner */}
                <div className="relative h-48 md:h-64 rounded-2xl overflow-hidden group border border-slate-800/80 bg-slate-900/40">
                    <img
                        src={coverSrc}
                        alt="Cover"
                        className="w-full h-full object-cover"
                    />
                    {isEditing && (
                        <>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                id="coverUpload"
                                style={{ display: "none" }}
                                onChange={handleCoverUpload}
                            />
                            <button type="button" onClick={() => document.getElementById('coverUpload')?.click()} className="absolute right-4 bottom-4 bg-slate-900/80 backdrop-blur-md hover:bg-slate-800 border border-slate-850 rounded-xl p-2.5 text-slate-200 transition-all">
                                <Camera className="h-5 w-5" />
                            </button>
                        </>
                    )}
                </div>

                {/* Avatar Banner */}
                <div className="px-8 -mt-16 md:-mt-20 flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
                    <div className="relative inline-block">
                        <img 
                            src={avatarSrc}
                            alt="Profile"
                            className="w-32 h-32 md:w-36 md:h-36 rounded-full object-cover border-4 border-[#070913] bg-slate-950 shadow-xl"
                        />
                        {isEditing && (
                            <>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    id="avatarUpload"
                                    style={{ display: "none" }}
                                    onChange={handleAvatarUpload}
                                />
                                <button type="button" onClick={() => document.getElementById('avatarUpload')?.click()} className="absolute bottom-0 right-0 bg-slate-900/80 backdrop-blur border border-slate-850 hover:bg-slate-850 rounded-xl p-2 text-[10px] text-slate-200 font-semibold transition-all flex items-center gap-1 shadow-lg">
                                    <Camera className="h-3 w-3" />
                                    <span>Upload</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Details Section */}
                {isEditing ? (
                    <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-8 shadow-xl space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Username</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={editForm?.username || ""}
                                    onChange={handleInputChange}
                                    className="bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-slate-200 transition-all outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={editForm?.email || ""}
                                    onChange={handleInputChange}
                                    className="bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-slate-200 transition-all outline-none"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Job Title</label>
                                <input
                                    type="text"
                                    name="jobTitle"
                                    value={editForm?.jobTitle || ""}
                                    onChange={handleInputChange}
                                    className="bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-slate-200 transition-all outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Company</label>
                                <input
                                    type="text"
                                    name="company"
                                    value={editForm?.company || ""}
                                    onChange={handleInputChange}
                                    className="bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-slate-200 transition-all outline-none"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Location</label>
                                <input
                                    type="text"
                                    name="location"
                                    value={editForm?.location || ""}
                                    onChange={handleInputChange}
                                    className="bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-slate-200 transition-all outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Phone</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={editForm?.phone || ""}
                                    onChange={handleInputChange}
                                    className="bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-slate-200 transition-all outline-none"
                                />
                            </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</label>
                            <textarea
                                name="description"
                                value={editForm?.description || ""}
                                onChange={handleInputChange}
                                className="bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-slate-200 transition-all outline-none min-h-[100px] resize-y"
                                rows={4}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Skills</label>
                            <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/30 space-y-3">
                                <div className="flex flex-wrap gap-2">
                                    {editForm?.skills?.map((skill, index) => (
                                        <span key={index} className="flex items-center gap-1.5 text-xs bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-3 py-1.5">
                                            <span>{skill}</span>
                                            <button type="button" onClick={() => handleRemoveSkill(skill)} className="hover:text-red-400 text-slate-500 transition-colors">
                                                <X size={12} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <input 
                                        type="text"
                                        value={newSkill}
                                        onChange={(e) => setNewSkill(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                                        placeholder="Add a new skill..."
                                        className="flex-1 bg-slate-950/50 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-2 text-xs text-slate-200 transition-all outline-none"
                                    />
                                    <button type="button" onClick={handleAddSkill} className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-3 py-2 flex items-center justify-center transition-all">
                                        <Plus size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Experience</h3>
                                <button type="button" onClick={addExperience} className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"><Plus size={14} /> Add experience</button>
                            </div>
                            {editForm?.experience.map(exp => (
                                <div key={exp.id} className="border border-slate-800 rounded-xl p-4 bg-slate-950/30 grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {EXPERIENCE_FIELDS.map(([field, label]) => (
                                        <input key={field} aria-label={label} placeholder={label} value={exp[field] ?? ""} onChange={(e) => updateEntry("experience", exp.id, field, e.target.value)} className={inputClass} />
                                    ))}
                                    <button type="button" onClick={() => removeEntry("experience", exp.id)} className="text-left text-xs text-slate-500 hover:text-red-400">Remove</button>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Education</h3>
                                <button type="button" onClick={addEducation} className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"><Plus size={14} /> Add education</button>
                            </div>
                            {editForm?.education.map(edu => (
                                <div key={edu.id} className="border border-slate-800 rounded-xl p-4 bg-slate-950/30 grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {EDUCATION_FIELDS.map(([field, label]) => (
                                        <input key={field} aria-label={label} placeholder={label} value={edu[field]} onChange={(e) => updateEntry("education", edu.id, field, e.target.value)} className={inputClass} />
                                    ))}
                                    <button type="button" onClick={() => removeEntry("education", edu.id)} className="text-left text-xs text-slate-500 hover:text-red-400">Remove</button>
                                </div>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-slate-850/60">
                            <button type="button" onClick={() => setShowPasswordChange(!showPasswordChange)} className="flex items-center gap-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-4 py-2.5 rounded-xl transition-all">
                                <Lock size={14} />
                                <span>{showPasswordChange ? 'Cancel Password Change' : 'Change Password'}</span>
                            </button>
                            {showPasswordChange && (
                                <div className="mt-4 p-4 border border-slate-800 bg-slate-950/30 rounded-2xl space-y-4 max-w-md">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-400">Current Password</label>
                                        <div className="relative flex items-center">
                                            <input
                                                type={showCurrentPassword ? "text" : "password"}
                                                name="currentPassword"
                                                value={passwordForm.currentPassword}
                                                onChange={handlePasswordChange}
                                                className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-4 pr-11 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
                                            />
                                            <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-3 text-slate-500 hover:text-slate-300">
                                                {showCurrentPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-400">New Password</label>
                                        <div className="relative flex items-center">
                                            <input
                                                type={showNewPassword ? "text" : "password"}
                                                name="newPassword"
                                                value={passwordForm.newPassword}
                                                onChange={handlePasswordChange}
                                                className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-4 pr-11 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
                                            />
                                            <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 text-slate-500 hover:text-slate-300">
                                                {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-400">Confirm New Password</label>
                                        <div className="relative flex items-center">
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                name="confirmPassword"
                                                value={passwordForm.confirmPassword}
                                                onChange={handlePasswordChange}
                                                className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-4 pr-11 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
                                            />
                                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 text-slate-500 hover:text-slate-300">
                                                {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-8 shadow-xl">
                            <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-1">{user.username}</h1>
                            <p className="text-sm text-slate-400 mb-4 font-medium">{[user.jobTitle, user.company].filter(Boolean).join(' at ')}</p>

                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 mb-6 border-b border-slate-850/80 pb-6">
                                <div className="flex items-center gap-2">
                                    <MapPin size={14} className="text-slate-600" />
                                    <span>{user.location || 'No location provided'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Mail size={14} className="text-slate-600" />
                                    <span>{user.email}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone size={14} className="text-slate-600" />
                                    <span>{user.phone || 'No phone provided'}</span>
                                </div>
                            </div>
                                
                            <div className="space-y-3 mb-6 border-b border-slate-850/80 pb-6">
                                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">About</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">{user.description}</p>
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

                        {!isEditing && (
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
                        )}
                        
                        {!isEditing && (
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
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
