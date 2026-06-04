import React, { useState } from 'react';
import {  
  Lock, 
  Eye, 
  EyeOff,
  AlertCircle,
  User
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../../shared/config/api';
import { AxiosError, AxiosResponse } from 'axios';
import { toast } from 'react-toastify';

interface FormData {
  username: string;
  password: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } 

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    login(formData).then((res: AxiosResponse) => {
        console.log("login response:", res.data);
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('currentUser', JSON.stringify(res.data.user));
        console.log("User logged in successfully");
        navigate('/home', {replace: true});
    }).catch(
        (error: AxiosError) => {
        const message = error.response?.data as string?? 'Server error'
        toast.error(message);
        }
    ).finally(() => {
        setIsLoading(false);
        } 
    )
  };

  return (
    <div className="min-h-screen bg-[#070913] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-8 shadow-2xl shadow-black/50">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Welcome Back</h1>
          <p className="text-sm text-slate-400">Sign in to your account to continue</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username */}
          <div>
            <label htmlFor="username" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Username</label>
            <div className="relative flex items-center">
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
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <div className="flex items-center gap-1.5 text-xs text-red-400 mt-2">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.password}
              </div>
            )}
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between text-sm py-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-800 bg-slate-950/50 text-indigo-600 focus:ring-indigo-500/50 focus:ring-offset-slate-900 h-4 w-4"
              />
              <span className="text-slate-400 text-xs">Remember me</span>
            </label>

            <Link to="/forgot" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors no-underline">Forgot password?</Link>
          </div>

          {/* Submit Button */}
          <button type="submit" disabled={isLoading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3 font-semibold text-sm transition-all shadow-md shadow-indigo-600/25 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">
            {isLoading ? (
              <>
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </button>

          {/* Sign Up Link */}
          <div className="mt-6 text-center text-xs text-slate-400">
            <p>
              Don't have an account? <Link to="/register" className="text-indigo-400 hover:text-indigo-300 transition-colors font-medium no-underline"> Create account</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
