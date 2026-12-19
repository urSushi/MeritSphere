import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import {
  GraduationCap,
  Building2,
  ShieldCheck,
  Copy,
  Check,
  LogIn,
  X,
  KeyRound,
  Mail,
  UserCheck,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';

interface DemoLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoLoginModal: React.FC<DemoLoginModalProps> = ({ isOpen, onClose }) => {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'DEMO' | 'CUSTOM'>('DEMO');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Custom login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDemoSignIn = async (role: 'STUDENT' | 'PROVIDER' | 'ADMIN') => {
    try {
      setLoading(true);
      setError('');
      await loginAsDemo(role);
      onClose();
      if (role === 'STUDENT') navigate('/dashboard');
      else if (role === 'PROVIDER') navigate('/provider');
      else if (role === 'ADMIN') navigate('/admin');
    } catch (err: any) {
      setError(err.message || 'Failed to authenticate demo user');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await login(email, password);
      onClose();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [isOpen]);

  const demoRoles = [
    {
      role: 'STUDENT' as const,
      name: 'Usmaan Abdul Jaleel Shisha',
      title: 'Student Applicant',
      email: 'usmaan@meritsphere.edu',
      password: 'usmaan123',
      description: 'Pre-loaded with 3.85 CGPA, IELTS 7.5, Document Vault items, and active applications.',
      icon: GraduationCap,
      badgeColor: 'bg-indigo-100 text-indigo-900 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
      btnColor: 'bg-indigo-600 hover:bg-indigo-700 text-white'
    },
    {
      role: 'PROVIDER' as const,
      name: 'DAAD Germany',
      title: 'Scholarship Provider',
      email: 'daad@provider.de',
      password: 'provider123',
      description: 'Institutional portal managing verified scholarship listings, applicant verifications, and workflows.',
      icon: Building2,
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
      btnColor: 'bg-emerald-600 hover:bg-emerald-700 text-white'
    },
    {
      role: 'ADMIN' as const,
      name: 'System Admin',
      title: 'Platform Administrator',
      email: 'admin@meritsphere.edu',
      password: 'admin123',
      description: 'Audit logging, security monitoring, provider verification approvals, and database metrics.',
      icon: ShieldCheck,
      badgeColor: 'bg-purple-100 text-purple-900 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
      btnColor: 'bg-purple-600 hover:bg-purple-700 text-white'
    }
  ];

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#151122] rounded-3xl border border-slate-200 dark:border-[#2E2447] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-slate-50/80 dark:bg-[#101827]/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Access MeritSphere
              </h3>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Instant 1-click test credentials or sign in with your registered account
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="px-6 pt-4 flex gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E]">
          <button
            onClick={() => setActiveTab('DEMO')}
            className={`pb-3 text-xs font-semibold transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'DEMO'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Preset Demo Credentials (1-Click)</span>
          </button>
          <button
            onClick={() => setActiveTab('CUSTOM')}
            className={`pb-3 text-xs font-semibold transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'CUSTOM'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Account Login (Direct)</span>
          </button>
        </div>

        {/* Body content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 font-semibold flex items-center gap-2">
              <Info className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'DEMO' ? (
            <div className="space-y-3.5">
              <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 text-xs text-blue-900 dark:text-blue-300 leading-relaxed font-medium">
                Click any persona below to authenticate instantly with full role capabilities, pre-seeded applications, and real verified workflows.
              </div>

              <div className="grid grid-cols-1 gap-3.5">
                {demoRoles.map((d) => {
                  const Icon = d.icon;
                  return (
                    <div
                      key={d.role}
                      className="p-4 rounded-2xl bg-white dark:bg-[#161E2E] border border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase tracking-wider flex items-center gap-1 ${d.badgeColor}`}>
                            <Icon className="w-3.5 h-3.5" />
                            {d.title}
                          </span>
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {d.name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                          {d.description}
                        </p>

                        {/* Credentials snapshot */}
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-slate-700 dark:text-slate-300">
                          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-800">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{d.email}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(d.email, `${d.role}-email`)}
                              className="ml-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                              title="Copy Email"
                            >
                              {copiedKey === `${d.role}-email` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-800">
                            <KeyRound className="w-3 h-3 text-slate-400" />
                            <span>{d.password}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(d.password, `${d.role}-pass`)}
                              className="ml-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                              title="Copy Password"
                            >
                              {copiedKey === `${d.role}-pass` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleDemoSignIn(d.role)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-1.5 flex-shrink-0 cursor-pointer ${d.btnColor}`}
                      >
                        <span>1-Click Sign In</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleCustomLogin} className="space-y-4 max-w-md mx-auto py-2">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email..."
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password..."
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'Authenticating...' : 'Sign In with Account'}</span>
              </button>

              <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-2 font-medium">
                Don't have an account yet?{' '}
                <Link
                  to="/register"
                  onClick={onClose}
                  className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Create Student Account
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
