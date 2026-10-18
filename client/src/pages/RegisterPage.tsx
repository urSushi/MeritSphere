import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { GraduationCap, UserPlus, Building, User } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'STUDENT' | 'PROVIDER'>('STUDENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldOfStudy, setFieldOfStudy] = useState('Computer Science');
  const [gpa, setGpa] = useState('3.70');
  const [organizationName, setOrganizationName] = useState('');
  const [orgType, setOrgType] = useState('Government');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register({
        name,
        email,
        password,
        role,
        fieldOfStudy: role === 'STUDENT' ? fieldOfStudy : undefined,
        gpa: role === 'STUDENT' ? parseFloat(gpa) : undefined,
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
            className={`py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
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
            className={`py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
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
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">
              {role === 'STUDENT' ? 'Full Name' : 'Primary Contact Name'}
            </label>
            <input
              required
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
            />
          </div>

          <div>
            <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
            />
          </div>

          <div>
            <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
            />
          </div>

          {role === 'STUDENT' ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Field of Study</label>
                <input
                  type="text"
                  value={fieldOfStudy}
                  onChange={e => setFieldOfStudy(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-blue-500 shadow-2xs"
                />
              </div>
              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Current CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  value={gpa}
                  onChange={e => setGpa(e.target.value)}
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
                  placeholder="Global Fellowship Board"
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
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all disabled:opacity-50"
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
