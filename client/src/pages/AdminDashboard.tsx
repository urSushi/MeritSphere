import React, { useState, useEffect } from 'react';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.js';
import {
  ShieldAlert,
  Users,
  Building,
  GraduationCap,
  TrendingUp,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Globe,
  Activity,
  Search
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'audit'>('analytics');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.admin.getAnalytics(),
      api.admin.getUsers(),
      api.admin.getAuditLogs()
    ])
      .then(([an, u, logs]) => {
        setAnalytics(an);
        setUsers(u);
        setAuditLogs(logs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleVerifyProvider = async (providerId: string, currentStatus: boolean) => {
    try {
      await api.admin.verifyProvider(providerId, !currentStatus);
      loadData();
    } catch (err) {
      alert('Failed to update verification status');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 mt-2">Loading administrative command center...</p>
      </div>
    );
  }

  const filteredUsers = roleFilter === 'ALL'
    ? users
    : users.filter(u => u.role === roleFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Header */}
      <div className="bg-[#F8FAFC] dark:bg-slate-900 text-[#0A192F] dark:text-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-slate-200 dark:border-indigo-400/30 text-xs font-bold shadow-2xs">
            <ShieldAlert className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Superuser Oversight & Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A192F] dark:text-white">
            Administrative Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-400 max-w-xl font-medium">
            Real-time telemetry, provider accreditation verifications, user lifecycle management, and security audit trails.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            Refresh Telemetry
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Total Students</div>
          <div className="text-2xl font-black text-[#0A192F] dark:text-white mt-1">{analytics?.summary?.totalStudents || 0}</div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Organizations</div>
          <div className="text-2xl font-black text-[#0A192F] dark:text-white mt-1">{analytics?.summary?.totalProviders || 0}</div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Active Opportunities</div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{analytics?.summary?.totalScholarships || 0}</div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Total Applications</div>
          <div className="text-2xl font-black text-[#0A192F] dark:text-white mt-1">{analytics?.summary?.totalApplications || 0}</div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Acceptance Conversion</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{analytics?.summary?.successRate || '75%'}</div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold gap-6">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'analytics'
              ? 'border-blue-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>System Analytics & Funnels</span>
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'users'
              ? 'border-blue-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User & Provider Governance ({users.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'audit'
              ? 'border-blue-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Security Audit Trail ({auditLogs.length})</span>
        </button>
      </div>

      {/* Tab 1: Analytics & Conversion Funnels */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Applications by Stage Funnel */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <h2 className="text-sm font-extrabold text-[#0A192F] dark:text-white uppercase tracking-wider">
              Application Funnel by Stage
            </h2>
            <div className="space-y-3">
              {Object.entries(analytics?.applicationsByStatus || {}).map(([stage, count]: any) => (
                <div key={stage} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#0A192F] dark:text-slate-300 font-bold">{stage}</span>
                    <span className="text-[#0A192F] dark:text-white font-extrabold">{count} applicants</span>
                  </div>
                  <div className="w-full bg-white dark:bg-slate-800 rounded-full h-2 border border-slate-200/80 dark:border-slate-700">
                    <div
                      className={`h-2 rounded-full ${
                        stage === 'Selected'
                          ? 'bg-emerald-500'
                          : stage === 'Interview'
                          ? 'bg-purple-500'
                          : stage === 'Under Review'
                          ? 'bg-blue-500'
                          : stage === 'Rejected'
                          ? 'bg-rose-500'
                          : 'bg-indigo-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(15, count * 25))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Popular Destination Countries */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <h2 className="text-sm font-extrabold text-[#0A192F] dark:text-white uppercase tracking-wider">
              Top Destination Countries
            </h2>
            <div className="space-y-3">
              {analytics?.countryStats?.map((c: any) => (
                <div key={c.code} className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="px-1.5 py-0.5 rounded bg-[#F8FAFC] dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[10px] font-mono font-black uppercase text-[#0A192F] dark:text-slate-300">
                      {c.code}
                    </span>
                    <span className="font-extrabold text-[#0A192F] dark:text-slate-200">{c.country}</span>
                  </div>
                  <span className="font-black text-indigo-700 dark:text-indigo-300 bg-[#F8FAFC] dark:bg-indigo-950/60 px-2.5 py-1 rounded-md border border-slate-200 dark:border-indigo-800 shadow-2xs">
                    {c.scholarshipCount} Programs Available
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: User Management & Provider Verification */}
      {activeTab === 'users' && (
        <div className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden space-y-4">
          <div className="p-6 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-extrabold text-[#0A192F] dark:text-white uppercase tracking-wider">
                Platform User Directory
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">Toggle verification badges on scholarship providers.</p>
            </div>

            {/* Filter by Role */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#0A192F] dark:text-slate-400">Role:</span>
              <select
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                className="text-xs font-bold p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white focus:outline-none shadow-2xs"
              >
                <option value="ALL">All Roles</option>
                <option value="STUDENT">Students Only</option>
                <option value="PROVIDER">Providers Only</option>
                <option value="ADMIN">Admins Only</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-white dark:bg-slate-800/60 text-[11px] font-extrabold text-[#0A192F] dark:text-slate-400 uppercase tracking-wider border-b border-slate-200/90 dark:border-slate-800">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Profile Details</th>
                  <th className="p-4">Verification</th>
                  <th className="p-4 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-white/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 font-bold text-[#0A192F] dark:text-white">
                      {u.name}
                      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{u.email}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        u.role === 'ADMIN'
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                          : u.role === 'PROVIDER'
                          ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
                          : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-slate-700 dark:text-slate-300">
                      {u.role === 'STUDENT' && (
                        <span>
                          GPA: <strong className="text-[#0A192F] dark:text-white font-bold">{u.studentProfile?.gpa?.toFixed(2) || 'N/A'}</strong> • {u.studentProfile?.fieldOfStudy}
                        </span>
                      )}
                      {u.role === 'PROVIDER' && (
                        <span>
                          <strong className="text-[#0A192F] dark:text-white font-bold">{u.providerProfile?.organizationName}</strong> ({u.providerProfile?.type})
                        </span>
                      )}
                      {u.role === 'ADMIN' && <span className="text-slate-500 dark:text-slate-400 font-semibold">System Staff</span>}
                    </td>
                    <td className="p-4">
                      {u.role === 'PROVIDER' && u.providerProfile ? (
                        <button
                          onClick={() => handleVerifyProvider(u.providerProfile.id, u.providerProfile.isVerified)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors shadow-2xs ${
                            u.providerProfile.isVerified
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100'
                          }`}
                        >
                          {u.providerProfile.isVerified ? 'Accredited' : 'Pending Verification'}
                        </button>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">—</span>
                      )}
                    </td>
                    <td className="p-4 text-right text-slate-500 dark:text-slate-400 font-medium">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Security & Audit Logs */}
      {activeTab === 'audit' && (
        <div className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200/80 dark:border-slate-800">
            <h2 className="text-sm font-extrabold text-[#0A192F] dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              Live Security & Administrative Events
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">Chronological record of logins, submissions, and verifications.</p>
          </div>

          <div className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
            {auditLogs.map(log => (
              <div key={log.id} className="p-4 flex items-start justify-between gap-4 hover:bg-white/70 dark:hover:bg-slate-800/40 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded font-mono text-[10px] font-black bg-white dark:bg-slate-800 text-[#0A192F] dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 shadow-2xs">
                      {log.action}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="font-bold text-[#0A192F] dark:text-slate-300">{log.entity}</span>
                  </div>
                  <p className="text-slate-800 dark:text-slate-200 font-medium">{log.details}</p>
                  <div className="text-[10px] text-slate-600 dark:text-slate-400">
                    By: <strong className="text-[#0A192F] dark:text-slate-300 font-bold">{log.user?.name || 'System / Guest'}</strong> • IP: {log.ipAddress || '127.0.0.1'}
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono font-medium flex-shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
