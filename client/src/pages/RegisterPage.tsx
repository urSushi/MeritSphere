import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import {
  GraduationCap,
  Building,
  User,
  ChevronDown,
  Check,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  X
} from 'lucide-react';

const FIELDS_OF_STUDY = [
  'Computer Science',
  'Software Engineering',
  'Data Science & Artificial Intelligence',
  'Information Technology & Cybersecurity',
  'Electrical & Electronic Engineering',
  'Mechanical Engineering',
  'Civil & Environmental Engineering',
  'Biomedical Engineering',
  'Business Administration & Management',
  'Finance, Banking & Accounting',
  'Economics & Econometrics',
  'Marketing & International Business',
  'Medicine, Surgery & Health Sciences',
  'Public Health & Epidemiology',
  'Pharmacy & Pharmacology',
  'Biotechnology, Genetics & Life Sciences',
  'Physics & Applied Mathematics',
  'Chemistry & Materials Science',
  'Law & Legal Studies',
  'International Relations & Public Policy',
  'Environmental Science & Sustainable Development',
  'Architecture & Urban Planning',
  'Psychology & Cognitive Sciences',
  'Education, Teaching & Pedagogy',
  'Media, Journalism & Communications',
  'Arts, Literature & Humanities',
  'Agriculture & Food Science',
  'All Fields / Interdisciplinary'
];

interface PasswordCriteria {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'STUDENT' | 'PROVIDER'>('STUDENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // Password & Confirmation States
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  // Student specific
  const [fieldOfStudy, setFieldOfStudy] = useState('');
  const [showFieldDropdown, setShowFieldDropdown] = useState(false);
  const [gpa, setGpa] = useState('2.00');

  // Provider specific
  const [organizationName, setOrganizationName] = useState('');
  const [orgType, setOrgType] = useState('Government');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fieldDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (fieldDropdownRef.current && !fieldDropdownRef.current.contains(event.target as Node)) {
        setShowFieldDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const filteredFields = fieldOfStudy.trim()
    ? FIELDS_OF_STUDY.filter(f => f.toLowerCase().includes(fieldOfStudy.toLowerCase()))
    : FIELDS_OF_STUDY;

  // Evaluate Password Strength
  const criteria: PasswordCriteria = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password)
  };

  const strengthScore = Object.values(criteria).filter(Boolean).length;
  const isPasswordStrong = strengthScore === 5;
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  let strengthLabel = 'Enter Password';
  let strengthColor = 'bg-slate-300 dark:bg-slate-700 text-slate-500';

  if (password.length > 0) {
    if (strengthScore <= 2) {
      strengthLabel = 'Weak';
      strengthColor = 'bg-rose-500 text-rose-600 dark:text-rose-400';
    } else if (strengthScore <= 4) {
      strengthLabel = 'Moderate';
      strengthColor = 'bg-amber-500 text-amber-600 dark:text-amber-400';
    } else {
      strengthLabel = 'Strong';
      strengthColor = 'bg-emerald-500 text-emerald-600 dark:text-emerald-400';
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate strong password
    if (!isPasswordStrong) {
      setError('Please fulfill all 5 password requirements to create a secure password.');
      return;
    }

    // Validate password confirmation
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please ensure both fields are identical.');
      return;
    }

    // Validate CGPA minimum criteria
    if (role === 'STUDENT' && gpa && (parseFloat(gpa) < 2.00 || parseFloat(gpa) > 4.00)) {
      setError('CGPA must be between 2.00 (minimum academic criteria) and 4.00.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name,
        email,
        password,
        role,
        fieldOfStudy: role === 'STUDENT' ? (fieldOfStudy || 'General Studies') : undefined,
        gpa: role === 'STUDENT' ? (gpa ? parseFloat(gpa) : 2.00) : undefined,
        organizationName: role === 'PROVIDER' ? organizationName : undefined,
        type: role === 'PROVIDER' ? orgType : undefined
      });
      navigate(role === 'STUDENT' ? '/dashboard' : '/provider');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="bg-[#F8FAFC] dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-2xs">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-[#0A192F] dark:text-white tracking-tight">
            Create MeritSphere Account
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Join the centralized scholarship discovery and verification network.
          </p>
        </div>

        {/* Role Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs">
          <button
            type="button"
            onClick={() => setRole('STUDENT')}
            className={`py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              role === 'STUDENT'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-700 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Student</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('PROVIDER')}
            className={`py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              role === 'PROVIDER'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-700 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-white'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>Provider</span>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Full Name */}
          <div>
            <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">
              {role === 'STUDENT' ? 'Full Name' : 'Primary Contact Name'}
            </label>
            <input
              required
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={role === 'STUDENT' ? 'Enter your full name' : 'Enter primary contact name'}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
            />
          </div>

          {/* Email Address */}
          <div>
            <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
            />
          </div>

          {/* Strong Password Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-[#0A192F] dark:text-slate-300">
                Password
              </label>
              {password.length > 0 && (
                <span className={`text-[11px] font-black uppercase tracking-wider ${strengthColor.split(' ')[1]}`}>
                  {strengthLabel}
                </span>
              )}
            </div>

            <div className="relative">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onFocus={() => setPasswordFocused(true)}
                placeholder="Enter your password"
                className="w-full pl-3 pr-10 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Dynamic Password Strength Progress Bar */}
            {password.length > 0 && (
              <div className="pt-2 space-y-1.5">
                <div className="grid grid-cols-5 gap-1.5 h-1.5 w-full">
                  {[1, 2, 3, 4, 5].map((index) => (
                    <div
                      key={index}
                      className={`h-full rounded-full transition-all duration-300 ${
                        index <= strengthScore
                          ? strengthScore <= 2
                            ? 'bg-rose-500'
                            : strengthScore <= 4
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Password Suggestions & Requirements Checklist */}
            {(passwordFocused || password.length > 0) && (
              <div className="mt-2.5 p-3 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 space-y-2 shadow-2xs">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Password Requirements:</span>
                  <span className="text-[10px] text-slate-500 font-semibold">{strengthScore} of 5 met</span>
                </div>

                <div className="space-y-1.5">
                  <div className={`flex items-center gap-2 text-[11px] font-medium transition-colors ${
                    criteria.minLength ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${
                      criteria.minLength ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600' : 'border border-slate-300 dark:border-slate-600'
                    }`}>
                      {criteria.minLength ? <Check className="w-2.5 h-2.5" /> : null}
                    </div>
                    <span>At least 8 characters long</span>
                  </div>

                  <div className={`flex items-center gap-2 text-[11px] font-medium transition-colors ${
                    criteria.hasUpper ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${
                      criteria.hasUpper ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600' : 'border border-slate-300 dark:border-slate-600'
                    }`}>
                      {criteria.hasUpper ? <Check className="w-2.5 h-2.5" /> : null}
                    </div>
                    <span>At least 1 uppercase letter (A-Z)</span>
                  </div>

                  <div className={`flex items-center gap-2 text-[11px] font-medium transition-colors ${
                    criteria.hasLower ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${
                      criteria.hasLower ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600' : 'border border-slate-300 dark:border-slate-600'
                    }`}>
                      {criteria.hasLower ? <Check className="w-2.5 h-2.5" /> : null}
                    </div>
                    <span>At least 1 lowercase letter (a-z)</span>
                  </div>

                  <div className={`flex items-center gap-2 text-[11px] font-medium transition-colors ${
                    criteria.hasNumber ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${
                      criteria.hasNumber ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600' : 'border border-slate-300 dark:border-slate-600'
                    }`}>
                      {criteria.hasNumber ? <Check className="w-2.5 h-2.5" /> : null}
                    </div>
                    <span>At least 1 number (0-9)</span>
                  </div>

                  <div className={`flex items-center gap-2 text-[11px] font-medium transition-colors ${
                    criteria.hasSpecial ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${
                      criteria.hasSpecial ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600' : 'border border-slate-300 dark:border-slate-600'
                    }`}>
                      {criteria.hasSpecial ? <Check className="w-2.5 h-2.5" /> : null}
                    </div>
                    <span>At least 1 special character (e.g. !@#$%^&*)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-[#0A192F] dark:text-slate-300">
                Confirm Password
              </label>
              {passwordsMatch && (
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  <span>Passwords match</span>
                </span>
              )}
              {passwordsMismatch && (
                <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <X className="w-3 h-3" />
                  <span>Passwords do not match</span>
                </span>
              )}
            </div>

            <div className="relative">
              <input
                required
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className={`w-full pl-3 pr-10 py-3 rounded-xl border bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none font-semibold shadow-2xs transition-colors ${
                  passwordsMismatch
                    ? 'border-rose-400 dark:border-rose-700 focus:border-rose-500'
                    : passwordsMatch
                    ? 'border-emerald-400 dark:border-emerald-700 focus:border-emerald-500'
                    : 'border-slate-200 dark:border-slate-700 focus:border-blue-500'
                }`}
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5"
                title={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Student Fields */}
          {role === 'STUDENT' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Field of Study Searchable Combobox */}
              <div className="relative" ref={fieldDropdownRef}>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">
                  Field of Study
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={fieldOfStudy}
                    onChange={e => {
                      setFieldOfStudy(e.target.value);
                      setShowFieldDropdown(true);
                    }}
                    onFocus={() => setShowFieldDropdown(true)}
                    placeholder="Select or enter field of study"
                    autoComplete="off"
                    className="w-full pl-3 pr-8 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-semibold focus:outline-none focus:border-blue-500 shadow-2xs"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowFieldDropdown(!showFieldDropdown)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showFieldDropdown ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Autocomplete / Suggested Dropdown */}
                {showFieldDropdown && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-50 max-h-56 overflow-y-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-1.5 space-y-0.5 animate-in fade-in duration-150">
                    <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {fieldOfStudy.trim() ? `Suggestions matching "${fieldOfStudy}"` : 'All Fields of Study (Select or Type)'}
                    </div>

                    {filteredFields.length > 0 ? (
                      filteredFields.map((field) => (
                        <button
                          key={field}
                          type="button"
                          onClick={() => {
                            setFieldOfStudy(field);
                            setShowFieldDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                            fieldOfStudy === field
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70 hover:text-blue-600 dark:hover:text-blue-400'
                          }`}
                        >
                          <span>{field}</span>
                          {fieldOfStudy === field && <Check className="w-3.5 h-3.5 flex-shrink-0" />}
                        </button>
                      ))
                    ) : (
                      <div className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400 italic">
                        No standard field found. Press Enter or tab to keep custom entry "{fieldOfStudy}".
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="student-cgpa" className="font-bold text-[#0A192F] dark:text-slate-300 block">
                    Current CGPA
                  </label>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    Min criteria: 2.00
                  </span>
                </div>
                <input
                  id="student-cgpa"
                  type="number"
                  step="0.01"
                  min="2.00"
                  max="4.00"
                  value={gpa}
                  onChange={e => setGpa(e.target.value)}
                  placeholder="2.00"
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-blue-500 shadow-2xs"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Organization Name</label>
                <input
                  required
                  type="text"
                  value={organizationName}
                  onChange={e => setOrganizationName(e.target.value)}
                  placeholder="Enter organization name"
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
                />
              </div>
              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Provider Type</label>
                <select
                  value={orgType}
                  onChange={e => setOrgType(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none shadow-2xs"
                >
                  <option value="Government">Government Agency</option>
                  <option value="University">University Endowment</option>
                  <option value="Foundation">Philanthropic Foundation</option>
                  <option value="Corporate">Corporate / Private</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !isPasswordStrong || passwordsMismatch}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-600 dark:text-slate-400 font-medium">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};
