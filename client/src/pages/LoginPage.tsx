import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import {
  GraduationCap,
  Sparkles,
  Shield,
  Building,
  User,
  Copy,
  Check,
  ArrowRight,
  KeyRound,
  Lock,
  Mail
} from 'lucide-react';

interface DemoAccount {
  role: 'STUDENT' | 'PROVIDER' | 'ADMIN';
  title: string;
  name: string;
  email: string;
  pass: string;
  desc: string;
  icon: typeof User;
  badgeClass: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: 'STUDENT',
    title: 'Student Account',
    name: 'Usmaan Abdul Jaleel Shisha',
    email: 'usmaan@meritsphere.edu',
    pass: 'usmaan123',
    desc: 'Explore matched grants, readiness checklist, application tracker & document vault.',
    icon: User,
    badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border-blue-200 dark:border-blue-800'
  },
  {
    role: 'PROVIDER',
    title: 'Provider Account',
    name: 'DAAD Bureau',
    email: 'daad@provider.de',
    pass: 'provider123',
    desc: 'Create and publish scholarship calls, review applicants, and issue award status.',
    icon: Building,
    badgeClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
  },
  {
    role: 'ADMIN',
    title: 'Platform Admin',
    name: 'System Director',
    email: 'admin@meritsphere.edu',
    pass: 'admin123',
    desc: 'Access global analytics, verify provider credentials, manage audit logs and users.',
    icon: Shield,
    badgeClass: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200 dark:border-purple-800'
  }
];

export const LoginPage: React.FC = () => {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'STUDENT' | 'PROVIDER' | 'ADMIN') => {
    setLoading(true);
    setError('');
    try {
      await loginAsDemo(role);
      if (role === 'STUDENT') navigate('/dashboard');
      else if (role === 'PROVIDER') navigate('/provider');
      else if (role === 'ADMIN') navigate('/admin');
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAutofill = (acc: DemoAccount) => {
    setEmail(acc.email);
    setPassword(acc.pass);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      <div className="text-center max-w-xl mx-auto mb-8 sm:mb-12 space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-sm">
          <GraduationCap className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Sign In to MeritSphere
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Select a verified demo role for instant evaluation, or sign in directly with your registered account.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Dedicated Demo Credentials Section */}
        <div className="lg:col-span-7 bg-[#F8FAFC] dark:bg-[#161E2E] p-6 sm:p-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm sm:text-base font-black text-[#0A192F] dark:text-white">
                Demo Accounts &amp; Credentials
              </h2>
            </div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
              Instant 1-Click Access
            </span>
          </div>

          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
            Test all platform features without creating a new account. Click <strong>Instant Sign In</strong> to log in right away, or click <strong>Use Credentials</strong> to populate the form.
          </p>

          <div className="space-y-3.5">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              return (
                <div
                  key={acc.role}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-600 transition-all space-y-3 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-2xs">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xs sm:text-sm font-black text-[#0A192F] dark:text-white">
                            {acc.title}
                          </h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${acc.badgeClass}`}>
                            {acc.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5 font-medium">
                          {acc.desc}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Credentials Snippet */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-[#F8FAFC] dark:bg-slate-900/70 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-1 text-slate-700 dark:text-slate-300">
                      <span className="text-slate-500 dark:text-slate-500 font-bold">Email:</span>
                      <code className="font-mono text-[#0A192F] dark:text-slate-200 text-[11px] font-semibold truncate">{acc.email}</code>
                      <button
                        type="button"
                        onClick={() => handleCopy(acc.email, `${acc.role}-email`)}
                        className="p-1 hover:text-blue-600 text-slate-500 transition-colors"
                        title="Copy email"
                      >
                        {copiedKey === `${acc.role}-email` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-1 text-slate-700 dark:text-slate-300">
                      <span className="text-slate-500 dark:text-slate-500 font-bold">Password:</span>
                      <code className="font-mono text-[#0A192F] dark:text-slate-200 text-[11px] font-semibold">{acc.pass}</code>
                      <button
                        type="button"
                        onClick={() => handleCopy(acc.pass, `${acc.role}-pass`)}
                        className="p-1 hover:text-blue-600 text-slate-500 transition-colors"
                        title="Copy password"
                      >
                        {copiedKey === `${acc.role}-pass` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAutofill(acc)}
                      className="px-2.5 py-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded-lg transition-colors"
                    >
                      Use Credentials
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleDemoLogin(acc.role)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-2xs transition-colors disabled:opacity-50"
                    >
                      <span>Instant Sign In</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Standard Account Sign In */}
        <div className="lg:col-span-5 bg-[#F8FAFC] dark:bg-[#161E2E] p-6 sm:p-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-6">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-black text-[#0A192F] dark:text-white">
              Direct Account Sign In
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
              Enter your credentials to access your saved profile.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs font-bold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-colors disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In with Email'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-600 dark:text-slate-400 font-medium">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

