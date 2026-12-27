import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  MapPin, 
  Briefcase, 
  FileText, 
  Lock, 
  Eye, 
  EyeOff,
  CheckCircle,
  AlertCircle 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { User__ } from '../../shared/interfaces/register.interface';
import { toast } from 'react-toastify';
import { AxiosError, AxiosResponse } from 'axios';
import { register } from '../../shared/config/api';

interface FormErrors {
  [key: string]: string;
}

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<User__>({
    username: '',
    email: '',
    location: '',
    jobTitle: '',
    description: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.jobTitle.trim()) {
      newErrors.jobTitle = 'Job title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({...prev, [name]: value}));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({...prev, [name]: ''}));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    register(formData).then ((res: AxiosResponse) => {
      console.log('checking for errors regarding response', res);
      toast.success('Registration successful!');
      navigate('/');
    }).catch(
      (error: AxiosError) => {
        const message = error.response?.data as String ?? 'Server error';
        toast.error(message);
      }
    ).finally(() => {
      setIsLoading(false);
      }
    )
  };

  const getPasswordStrength = (password: string): { strength: string; className: string } => {
    if (password.length === 0) return { strength: '', className: '' };
    if (password.length < 6) return { strength: 'Weak', className: 'text-red-400' };
    if (password.length < 10) return { strength: 'Medium', className: 'text-yellow-400' };
    return { strength: 'Strong', className: 'text-emerald-400' };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  return (
    <div className="min-h-screen bg-[#070913] flex items-center justify-center p-4 font-sans py-12">
      <div className="w-full max-w-2xl bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-8 shadow-2xl shadow-black/50">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Create Account</h1>
          <p className="text-sm text-slate-400">Join our community and get started today</p>
        </div>

        {/* Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>

          {/* Username */}
          <div>
            <label htmlFor="username" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Username</label>
            <div className='relative flex items-center'>
              <User className="absolute left-3.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                className={`w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none ${
                  errors.username ? 'border-red-500/70 focus:ring-red-500/30 focus:border-red-500/70' : ''
                }`}
                placeholder="Enter your username"
              />
            </div>
            {errors.username && (
              <div className="flex items-center gap-1.5 text-xs text-red-400 mt-2">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.username}
              </div>
            )}
          </div>
        
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 h-4 w-4 text-slate-500" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none ${
                  errors.email ? 'border-red-500/70 focus:ring-red-500/30 focus:border-red-500/70' : ''
                }`}
                placeholder="Enter your email address"
              />
            </div>
            {errors.email && (
              <div className="flex items-center gap-1.5 text-xs text-red-400 mt-2">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.email}
              </div>
            )}
          </div>

          {/* Location and Job Title Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location */}
            <div>
              <label htmlFor="location" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Location</label>
              <div className="relative flex items-center">
                <MapPin className="absolute left-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className={`w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none ${
                    errors.location ? 'border-red-500/70 focus:ring-red-500/30 focus:border-red-500/70' : ''
                  }`}
                  placeholder="City, Country"
                />
              </div>
              {errors.location && (
                <div className="flex items-center gap-1.5 text-xs text-red-400 mt-2">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.location}
                </div>
              )}
            </div>

            {/* Job Title */}
            <div>
              <label htmlFor="jobTitle" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Job Title</label>
              <div className="relative flex items-center">
                <Briefcase className="absolute left-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  id="jobTitle"
                  name="jobTitle"
                  value={formData.jobTitle}
                  onChange={handleInputChange}
                  className={`w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none ${
                    errors.jobTitle ? 'border-red-500/70 focus:ring-red-500/30 focus:border-red-500/70' : ''
                  }`}
                  placeholder="Your current role"
                />
              </div>
              {errors.jobTitle && (
                <div className="flex items-center gap-1.5 text-xs text-red-400 mt-2">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.jobTitle}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</label>
            <div className="relative">
              <FileText className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className={`w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none min-h-[100px] ${
                  errors.description ? 'border-red-500/70 focus:ring-red-500/30 focus:border-red-500/70' : ''
                }`}
                placeholder="Tell us about yourself and your professional background..."
              />
            </div>
            {errors.description && (
              <div className="flex items-center gap-1.5 text-xs text-red-400 mt-2">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.description}
              </div>
            )}
          </div>

          {/* Password Fields Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl pl-11 pr-11 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none ${
                    errors.password ? 'border-red-500/70 focus:ring-red-500/30 focus:border-red-500/70' : ''
                  }`}
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {formData.password && (
                <div className={`text-xs mt-1.5 font-medium ${passwordStrength.className}`}>
                  Password strength: {passwordStrength.strength}
                </div>
              )}
              {errors.password && (
                <div className="flex items-center gap-1.5 text-xs text-red-400 mt-2">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.password}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Confirm Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 h-4 w-4 text-slate-500" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl pl-11 pr-11 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none ${
                    errors.confirmPassword ? 'border-red-500/70 focus:ring-red-500/30 focus:border-red-500/70' : ''
                  }`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {formData.confirmPassword && formData.password === formData.confirmPassword && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-2">
                  <CheckCircle className="h-3.5 w-3.5" />Passwords match</div>
              )}
              {errors.confirmPassword && (
                <div className="flex items-center gap-1.5 text-xs text-red-400 mt-2">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.confirmPassword}
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3 font-semibold text-sm transition-all shadow-md shadow-indigo-600/25 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            {isLoading ? (
              <>
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>

          {/* Sign In Link */}
          <p className="mt-6 text-center text-xs text-slate-400">
            Already have an account? <Link to="/" className="text-indigo-400 hover:text-indigo-300 transition-colors font-medium no-underline"> Sign in here!</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

