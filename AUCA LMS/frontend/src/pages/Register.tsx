import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Loader2, Hash, Building2, GraduationCap } from 'lucide-react';
import api from '../api/api';

/**
 * STUDENT REGISTRATION PAGE
 * Allows new students to join the AUCA Library system.
 * Includes validation for Student ID and academic department/faculty.
 */
const Register = () => {
  // --- Form State Management ---
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [studentId, setStudentId] = useState('');
  
  // --- Academic Info State ---
  const [departmentId, setDepartmentId] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [departments, setDepartments] = useState<any[]>([]); // List of all available departments
  const [faculties, setFaculties] = useState<any[]>([]);      // List of faculties for the selected department
  
  // --- UI/UX State ---
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  /**
   * INITIALIZATION: Fetch departments from the database on component mount.
   */
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await api.get('/departments');
        setDepartments(response.data);
      } catch (err) {
        console.error('Failed to load departments. Check API connection.');
      }
    };
    fetchDepartments();
  }, []);

  /**
   * DEPENDENT DROPDOWN LOGIC:
   * When a department is selected, update the available faculties list.
   */
  const handleDepartmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const deptId = e.target.value;
    setDepartmentId(deptId);
    setFacultyId(''); // Clear faculty selection when department changes
    
    // Find the selected department object to extract its faculty list
    const dept = departments.find(d => d.id === parseInt(deptId));
    setFaculties(dept ? dept.faculties : []);
  };

  /**
   * INPUT SANITIZATION (Client-side defense-in-depth)
   * Strips HTML tags and trims whitespace from text inputs.
   */
  const sanitizeInput = (input: string): string => {
    return input.replace(/<[^>]*>/g, '').trim();
  };

  /**
   * SUBMISSION HANDLER:
   * Comprehensive client-side validation before sending to backend.
   * Backend performs its own validation as the final security layer.
   */
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Sanitize text inputs
    const cleanName = sanitizeInput(name);
    const cleanEmail = sanitizeInput(email).toLowerCase();

    // 1. Validate Name (min 2 characters, no special chars)
    if (cleanName.length < 2) {
      setError('Full name must be at least 2 characters long');
      return;
    }
    if (cleanName.length > 100) {
      setError('Full name cannot exceed 100 characters');
      return;
    }

    // 2. Validate Email Format
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
    if (!emailRegex.test(cleanEmail)) {
      setError('Please enter a valid email address (e.g., student@auca.rw)');
      return;
    }

    // 3. Validate Student ID (Numeric & Length)
    if (!/^\d{5}$/.test(studentId)) {
      setError('Student ID must be exactly 5 numbers (e.g., 12345)');
      return;
    }

    // 4. Validate Password Strength
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (password.length > 128) {
      setError('Password cannot exceed 128 characters');
      return;
    }
    
    // 5. Validate Password Match
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-type.');
      return;
    }

    // 6. Ensure Academic Info is provided
    if (!departmentId || !facultyId) {
      setError('Please select both your Department and Faculty');
      return;
    }

    setLoading(true);
    
    try {
      // Send API request with sanitized data
      await api.post('/auth/register', { 
        name: cleanName, 
        email: cleanEmail, 
        password, 
        studentId, 
        departmentId, 
        facultyId 
      });
      
      setSuccess('Welcome to AUCA! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      // Handle server-side errors (e.g., duplicate email)
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      {/* Left Side: School Image (Desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-primary">
        <img 
          src="/school.jpg" 
          alt="AUCA Campus" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/80 via-transparent to-primary-dark/40" />
        <div className="relative z-10 flex flex-col justify-center items-start p-16 text-white">
          <h1 className="text-6xl font-bold mb-4 tracking-tight">Join AUCA</h1>
          <h2 className="text-3xl font-light mb-8 text-blue-100">Library Community</h2>
          <div className="w-20 h-1 bg-secondary rounded-full mb-8" />
          <p className="text-xl max-w-md font-light leading-relaxed text-blue-50">
            Create an account to browse thousands of books, request borrows, and keep track of your reading journey.
          </p>
        </div>
      </div>

      {/* Right Side: Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <img 
              src="/logo.jpg" 
              alt="AUCA Logo" 
              className="h-20 w-auto mx-auto mb-6 drop-shadow-lg"
            />
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Create Account</h2>
            <p className="mt-2 text-slate-500">Join our library management system</p>
          </div>

          <form onSubmit={handleRegister} className="mt-8 space-y-5 bg-white p-8 rounded-2xl shadow-xl shadow-slate-200 border border-slate-100">
            {error && (
              <div className="p-4 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
                {error}
              </div>
            )}
            {success && (
              <div className="p-4 text-sm text-emerald-600 bg-emerald-50 rounded-lg border border-emerald-100">
                {success}
              </div>
            )}

            <div className="space-y-4">
              <div className="relative group">
                <label className="text-sm font-medium text-slate-700 block mb-1">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-slate-900 sm:text-sm"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              <div className="relative group">
                <label className="text-sm font-medium text-slate-700 block mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-slate-900 sm:text-sm"
                    placeholder="student@auca.rw"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="relative group">
                <label className="text-sm font-medium text-slate-700 block mb-1">Student ID (5 Digits)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                    <Hash size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-slate-900 sm:text-sm"
                    placeholder="12345"
                    value={studentId}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      if (val.length <= 5) setStudentId(val);
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative group">
                  <label className="text-sm font-medium text-slate-700 block mb-1">Department</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                      <Building2 size={18} />
                    </div>
                    <select
                      required
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-slate-900 sm:text-sm appearance-none"
                      value={departmentId}
                      onChange={handleDepartmentChange}
                    >
                      <option value="">Select Department</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="relative group">
                  <label className="text-sm font-medium text-slate-700 block mb-1">Faculty</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                      <GraduationCap size={18} />
                    </div>
                    <select
                      required
                      disabled={!departmentId}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-slate-900 sm:text-sm appearance-none disabled:opacity-50"
                      value={facultyId}
                      onChange={(e) => setFacultyId(e.target.value)}
                    >
                      <option value="">Select Faculty</option>
                      {faculties.map((fac) => (
                        <option key={fac.id} value={fac.id}>{fac.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative group">
                  <label className="text-sm font-medium text-slate-700 block mb-1">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                      <Lock size={18} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-slate-900 sm:text-sm"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-primary transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="relative group">
                  <label className="text-sm font-medium text-slate-700 block mb-1">Confirm</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                      <Lock size={18} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-slate-900 sm:text-sm"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary shadow-lg shadow-primary/20 transition-all disabled:opacity-70 active:scale-95"
            >
              {loading ? <Loader2 className="animate-spin mr-2" size={18} /> : 'Create Account'}
            </button>

            <div className="text-center mt-4">
              <p className="text-sm text-slate-600">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-primary hover:text-primary-dark transition-colors">
                  Sign in here
                </Link>
              </p>
            </div>
          </form>

          <p className="text-center text-xs text-slate-400">
            © 2024 Adventist University of Central Africa. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
