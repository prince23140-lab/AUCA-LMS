import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Loader2, AlertCircle, Hash } from 'lucide-react';
import api from '../api/api';

/**
 * LOGIN COMPONENT
 * Handles authentication for three different portals: Student, Librarian, and Admin.
 */
const Login = () => {
  // --- Form State ---
  const [identifier, setIdentifier] = useState(''); // Stores either Email (Staff) or Student ID (Student)
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // --- Portal Context ---
  // We detect which portal the user is on based on the URL path.
  const path = window.location.pathname;
  let portalName = 'Student';
  let allowedRole = 'STUDENT';
  let isStudentPortal = true;

  if (path.includes('/admin')) {
    portalName = 'Admin';
    allowedRole = 'ADMIN';
    isStudentPortal = false;
  } else if (path.includes('/librarian')) {
    portalName = 'Librarian';
    allowedRole = 'LIBRARIAN';
    isStudentPortal = false;
  }

  /**
   * INPUT SANITIZATION (Client-side defense-in-depth)
   * Strips HTML tags to prevent XSS via form inputs.
   */
  const sanitizeInput = (input: string): string => {
    return input.replace(/<[^>]*>/g, '').trim();
  };

  /**
   * LOGIN SUBMISSION HANDLER
   * Authenticates the user and enforces role-based portal access.
   * Includes client-side validation before sending to backend.
   */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // CLIENT-SIDE VALIDATION
    const cleanIdentifier = sanitizeInput(identifier);

    if (!cleanIdentifier) {
      setError(isStudentPortal ? 'Please enter your Student ID' : 'Please enter your email address');
      return;
    }

    if (isStudentPortal) {
      // Validate Student ID format: exactly 5 digits
      if (!/^\d{5}$/.test(cleanIdentifier)) {
        setError('Student ID must be exactly 5 digits (e.g., 12345)');
        return;
      }
    } else {
      // Validate email format
      const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
      if (!emailRegex.test(cleanIdentifier.toLowerCase())) {
        setError('Please enter a valid email address');
        return;
      }
    }

    if (!password) {
      setError('Please enter your password');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      // Step 1: Prepare the request payload with sanitized data
      const payload: any = { password };
      if (isStudentPortal) {
        payload.studentId = cleanIdentifier;
      } else {
        payload.email = cleanIdentifier.toLowerCase();
      }

      // Step 2: Send authentication request to the backend
      const response = await api.post('/auth/login', payload);
      const userRole = response.data.user.role.toUpperCase();

      // Step 3: STRICT ROLE CHECK
      // Prevents a student from logging into the /admin portal and vice-versa.
      if (userRole !== allowedRole) {
        setError(`Access Denied. This is the ${portalName} Portal. Your account is a ${userRole} account.`);
        setLoading(false);
        return;
      }

      // Step 4: Persist the session in Local Storage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Step 5: Redirect to the user's specific dashboard
      navigate(`/${userRole.toLowerCase()}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      {/* 1. LEFT SIDE: Visual Branding Section */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
        <img 
          src="/school.jpg" 
          alt="AUCA Campus" 
          className="absolute inset-0 w-full h-full object-cover opacity-100 scale-110 animate-pulse-slow"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 flex flex-col justify-center items-start p-16 text-white">
          <h1 className="text-6xl font-bold mb-4 tracking-tight">AUCA</h1>
          <h2 className="text-3xl font-light mb-8 text-blue-100">{portalName} Portal</h2>
          <div className="w-20 h-1 bg-secondary rounded-full mb-8" />
          <p className="text-xl max-w-md font-light leading-relaxed text-blue-50">
             "The fear of the LORD is the beginning of wisdom."
          </p>
        </div>
      </div>

      {/* 2. RIGHT SIDE: Authentication Form Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          
          {/* Header & Logo */}
          <div className="text-center">
            <div className="p-2 bg-white rounded-2xl mb-6 shadow-xl shadow-slate-200 w-fit mx-auto">
              <img src="/logo.jpg" alt="AUCA Logo" className="h-20" />
            </div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">{portalName} Login</h2>
            <p className="mt-4 text-slate-500 font-medium">Access your AUCA Library account</p>
          </div>

          {/* Login Form Card */}
          <form onSubmit={handleLogin} className="mt-8 space-y-6 bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100">
            
            {/* Error Message Display */}
            {error && (
              <div className="p-4 text-sm text-red-600 bg-red-50 rounded-2xl border border-red-100 flex items-start space-x-2 animate-shake">
                <AlertCircle className="shrink-0 mt-0.5" size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-5">
              {/* Identity Field (Email or Student ID) */}
              <div className="relative group">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] block mb-2 ml-1">
                  {isStudentPortal ? 'Student ID (5 Digits)' : 'Email Address'}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                    {isStudentPortal ? <Hash size={20} /> : <Mail size={20} />}
                  </div>
                  <input
                    type={isStudentPortal ? 'text' : 'email'}
                    required
                    maxLength={isStudentPortal ? 5 : undefined}
                    className="block w-full pl-12 pr-3 py-4 border border-slate-200 rounded-2xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-slate-900 font-medium"
                    placeholder={isStudentPortal ? 'e.g. 12345' : 'librarian@auca.rw'}
                    value={identifier}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (isStudentPortal) {
                        // Numeric-only validation for student IDs
                        if (/^\d*$/.test(val)) setIdentifier(val);
                      } else {
                        setIdentifier(val);
                      }
                    }}
                  />
                </div>
              </div>

              {/* Password Field with visibility toggle */}
              <div className="relative group">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] block mb-2 ml-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                    <Lock size={20} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="block w-full pl-12 pr-12 py-4 border border-slate-200 rounded-2xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-slate-900 font-medium"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-primary transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-2xl text-lg font-bold text-white bg-primary hover:bg-primary-dark shadow-xl shadow-primary/30 transition-all disabled:opacity-70 active:scale-95"
            >
              {loading ? <Loader2 className="animate-spin mr-2" size={24} /> : `Sign In to ${portalName}`}
            </button>

            {/* Registration Link (Only for students) */}
            {portalName === 'Student' && (
              <div className="text-center mt-6">
                <p className="text-sm text-slate-600">
                  Don't have an account?{' '}
                  <Link to="/register" className="font-bold text-primary hover:text-primary-dark transition-colors underline underline-offset-4">
                    Create an account
                  </Link>
                </p>
              </div>
            )}
          </form>

          {/* University Footer */}
          <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">
            Adventist University of Central Africa
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
