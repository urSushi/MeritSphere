import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.js';
import { Scholarship, Application } from '../types/index.js';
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
  Search,
  Award,
  Trash2,
  AlertCircle,
  Filter,
  Check,
  X,
  ExternalLink,
  Eye,
  BarChart3,
  ArrowUpDown
} from 'lucide-react';
import { MonthlyReportSegment } from '../components/MonthlyReportSegment.js';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<'analytics' | 'scholarships' | 'applications' | 'users' | 'audit' | 'reports'>('analytics');

  // Filters & Sorting
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [userSort, setUserSort] = useState<'newest' | 'name' | 'email' | 'role'>('newest');

  const [scholarshipFilter, setScholarshipFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [scholarshipSearch, setScholarshipSearch] = useState('');
  const [scholarshipSort, setScholarshipSort] = useState<'newest' | 'deadline' | 'applicants' | 'gpa' | 'title'>('newest');

  const [applicationFilter, setApplicationFilter] = useState('ALL');
  const [applicationSearch, setApplicationSearch] = useState('');
  const [applicationSort, setApplicationSort] = useState<'date' | 'readiness' | 'gpa' | 'name' | 'scholarship'>('date');

  // Action state
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [selectedProposalForDecline, setSelectedProposalForDecline] = useState<Scholarship | null>(null);
  const [inspectedProposal, setInspectedProposal] = useState<Scholarship | null>(null);
  const [declineRemarks, setDeclineRemarks] = useState('');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.admin.getAnalytics(),
      api.admin.getUsers(),
      api.admin.getAuditLogs(),
      api.admin.getScholarships(),
      api.admin.getApplications()
    ])
      .then(([an, u, logs, schs, apps]) => {
        setAnalytics(an);
        setUsers(u);
        setAuditLogs(logs);
        setScholarships(schs);
        setApplications(apps);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Lock body scroll and trigger zero-peeking modal styling
  useEffect(() => {
    if (selectedProposalForDecline || inspectedProposal) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [selectedProposalForDecline, inspectedProposal]);

  const handleVerifyProvider = async (providerId: string, currentStatus: boolean) => {
    try {
      await api.admin.verifyProvider(providerId, !currentStatus);
      loadData();
    } catch (err) {
      alert('Failed to update provider accreditation status');
    }
  };

  const handleApproveScholarship = async (scholarshipId: string) => {
    setActionLoadingId(scholarshipId);
    try {
      await api.admin.approveScholarship(scholarshipId);
      alert('Scholarship proposal successfully approved and published! It is now live in the global catalog and the provider has been notified.');
      if (inspectedProposal?.id === scholarshipId) {
        setInspectedProposal(null);
      }
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to approve scholarship');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenDeclineModal = (sch: Scholarship) => {
    setSelectedProposalForDecline(sch);
    setDeclineRemarks('');
  };

  const handleConfirmDecline = async () => {
    if (!selectedProposalForDecline) return;
    setActionLoadingId(selectedProposalForDecline.id);
    try {
      await api.admin.declineScholarship(selectedProposalForDecline.id, declineRemarks);
      alert('Scholarship proposal declined. Feedback remarks have been delivered to the provider.');
      if (inspectedProposal?.id === selectedProposalForDecline.id) {
        setInspectedProposal(null);
      }
      setSelectedProposalForDecline(null);
      setDeclineRemarks('');
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to decline scholarship proposal');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteScholarship = async (scholarshipId: string) => {
    if (!confirm('Are you sure you want to permanently remove this scholarship listing?')) return;
    setActionLoadingId(scholarshipId);
    try {
      await api.admin.deleteScholarship(scholarshipId);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete scholarship');
    } finally {
      setActionLoadingId(null);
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

  const pendingProposalsCount = scholarships.filter(s => s.approvalStatus === 'PENDING').length;
  const approvedCount = scholarships.filter(s => s.approvalStatus === 'APPROVED').length;
  const rejectedCount = scholarships.filter(s => s.approvalStatus === 'REJECTED').length;

  const filteredScholarships = scholarships.filter(sch => {
    if (scholarshipFilter !== 'ALL' && sch.approvalStatus !== scholarshipFilter) {
      return false;
    }
    if (scholarshipSearch.trim()) {
      const q = scholarshipSearch.toLowerCase();
      const matchTitle = sch.title.toLowerCase().includes(q);
      const matchProvider = sch.provider?.organizationName?.toLowerCase().includes(q);
      const matchUniv = sch.university?.name?.toLowerCase().includes(q);
      const matchCountry = sch.university?.country?.name?.toLowerCase().includes(q);
      const matchDegree = sch.degreeLevel?.toLowerCase().includes(q);
      if (!matchTitle && !matchProvider && !matchUniv && !matchCountry && !matchDegree) {
        return false;
      }
    }
    return true;
  });

  const sortedScholarships = [...filteredScholarships].sort((a, b) => {
    switch (scholarshipSort) {
      case 'deadline':
        return new Date(a.applicationDeadline || 0).getTime() - new Date(b.applicationDeadline || 0).getTime();
      case 'applicants':
        return ((b._count?.applications || 0) - (a._count?.applications || 0));
      case 'gpa':
        return (b.minGpa || 0) - (a.minGpa || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'newest':
      default:
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }
  });

  const filteredApplications = applications.filter(app => {
    if (applicationFilter !== 'ALL' && app.status !== applicationFilter) {
      return false;
    }
    if (applicationSearch.trim()) {
      const q = applicationSearch.toLowerCase();
      const matchStudentName = app.student?.name?.toLowerCase().includes(q);
      const matchStudentEmail = app.student?.email?.toLowerCase().includes(q);
      const matchSchTitle = app.scholarship?.title?.toLowerCase().includes(q);
      const matchUniv = app.scholarship?.university?.name?.toLowerCase().includes(q);
      if (!matchStudentName && !matchStudentEmail && !matchSchTitle && !matchUniv) {
        return false;
      }
    }
    return true;
  });

  const sortedApplications = [...filteredApplications].sort((a, b) => {
    switch (applicationSort) {
      case 'readiness':
        return (b.readinessScore || 0) - (a.readinessScore || 0);
      case 'gpa':
        return (((b.student as any)?.studentProfile?.gpa || 0) - ((a.student as any)?.studentProfile?.gpa || 0));
      case 'name':
        return ((a.student?.name || '').localeCompare(b.student?.name || ''));
      case 'scholarship':
        return ((a.scholarship?.title || '').localeCompare(b.scholarship?.title || ''));
      case 'date':
      default:
        return new Date(b.applicationDate).getTime() - new Date(a.applicationDate).getTime();
    }
  });

  const filteredUsers = users.filter(u => {
    if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
    if (userSearch.trim()) {
      const q = userSearch.toLowerCase();
      const matchName = u.name?.toLowerCase().includes(q);
      const matchEmail = u.email?.toLowerCase().includes(q);
      const matchOrg = u.providerProfile?.organizationName?.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchOrg) return false;
    }
    return true;
  });

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    switch (userSort) {
      case 'name':
        return (a.name || '').localeCompare(b.name || '');
      case 'email':
        return (a.email || '').localeCompare(b.email || '');
      case 'role':
        return (a.role || '').localeCompare(b.role || '');
      case 'newest':
      default:
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }
  });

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
            Real-time telemetry, provider scholarship proposal approvals, student application dossiers, and system audit trails.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {pendingProposalsCount > 0 && (
            <button
              onClick={() => {
                setActiveTab('scholarships');
                setScholarshipFilter('PENDING');
              }}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-extrabold transition-colors shadow-sm flex items-center gap-1.5 animate-pulse"
            >
              <AlertCircle className="w-4 h-4" />
              <span>{pendingProposalsCount} Proposals Awaiting Review</span>
            </button>
          )}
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
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Total Opportunities</div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{scholarships.length}</div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Pending Proposals</div>
          <div className={`text-2xl font-black mt-1 ${pendingProposalsCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-[#0A192F] dark:text-white'}`}>
            {pendingProposalsCount}
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Total Applications</div>
          <div className="text-2xl font-black text-[#0A192F] dark:text-white mt-1">{applications.length}</div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold gap-4 sm:gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'border-indigo-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>System Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('scholarships')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'scholarships'
              ? 'border-indigo-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Scholarships & Proposals</span>
          {pendingProposalsCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-slate-950">
              {pendingProposalsCount} new
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('applications')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'applications'
              ? 'border-indigo-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Student Applications Explorer ({applications.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'users'
              ? 'border-indigo-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Users & Providers ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'audit'
              ? 'border-indigo-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Audit Trail ({auditLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'reports'
              ? 'border-indigo-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Monthly Audit Report</span>
        </button>
      </div>

      {/* Tab 1: System Analytics & Funnels */}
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

      {/* Tab 2: Scholarships & Proposals Oversight */}
      {activeTab === 'scholarships' && (
        <div className="space-y-6">
          {/* Subheader and Controls */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-extrabold text-[#0A192F] dark:text-white uppercase tracking-wider">
                  Provider Proposals & Platform Scholarships
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
                  Review incoming proposals from verified organizations, approve opportunities into public catalog, or decline with feedback remarks.
                </p>
              </div>

              {/* Status summary pills */}
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span className="px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold">
                  Total: {scholarships.length}
                </span>
                <span className="px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-bold">
                  Pending: {pendingProposalsCount}
                </span>
                <span className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold">
                  Approved: {approvedCount}
                </span>
                <span className="px-3 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold">
                  Declined: {rejectedCount}
                </span>
              </div>
            </div>

            {/* Filter Bar, Search & Sort */}
            <div className="flex flex-col md:flex-row md:items-center gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search scholarship, provider, university, or country..."
                  value={scholarshipSearch}
                  onChange={e => setScholarshipSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-2xs"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map(status => (
                  <button
                    key={status}
                    onClick={() => setScholarshipFilter(status)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors shadow-2xs ${
                      scholarshipFilter === status
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {status === 'ALL' ? 'All Programs' : status === 'PENDING' ? 'Pending Review' : status === 'APPROVED' ? 'Approved & Live' : 'Declined'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  Sort:
                </span>
                <select
                  value={scholarshipSort}
                  onChange={e => setScholarshipSort(e.target.value as any)}
                  className="text-xs font-bold p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white focus:outline-none shadow-2xs"
                >
                  <option value="newest">Newest Added</option>
                  <option value="deadline">Upcoming Deadline</option>
                  <option value="applicants">Most Applicants</option>
                  <option value="gpa">Minimum GPA (Highest)</option>
                  <option value="title">Program Title (A-Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Scholarship List */}
          {sortedScholarships.length === 0 ? (
            <div className="text-center py-16 bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-medium">
              No scholarships or proposals match your selected criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {sortedScholarships.map(sch => {
                const isPending = sch.approvalStatus === 'PENDING';
                const isApproved = sch.approvalStatus === 'APPROVED';
                const isRejected = sch.approvalStatus === 'REJECTED';
                const isActionLoading = actionLoadingId === sch.id;

                return (
                  <div
                    key={sch.id}
                    className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="space-y-3 flex-1 min-w-0">
                      {/* Status Badges & Degree */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {isPending && (
                          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 flex items-center gap-1.5 shadow-2xs">
                            <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            Pending Admin Approval
                          </span>
                        )}
                        {isApproved && (
                          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1.5 shadow-2xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            Approved & Active in Catalog
                          </span>
                        )}
                        {isRejected && (
                          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700 flex items-center gap-1.5 shadow-2xs">
                            <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                            Declined by Admin
                          </span>
                        )}

                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white dark:bg-slate-800 text-[#0A192F] dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-2xs">
                          {sch.degreeLevel} • {sch.fundingType}
                        </span>

                        {sch.isUniversitySpecific && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                            University Direct
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0A192F] dark:text-white">
                        {sch.title}
                      </h3>

                      {/* Meta Information Bar */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 text-xs shadow-2xs">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Award Package</div>
                          <div className="font-black text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm">{sch.amount}</div>
                        </div>

                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Provider / Organization</div>
                          <div className="font-extrabold text-[#0A192F] dark:text-slate-200 truncate">
                            {sch.provider?.organizationName || 'Direct University Program'}
                          </div>
                          <div className="text-[10px] text-slate-500">{sch.provider?.email || sch.officialLink}</div>
                        </div>

                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Target University & Host</div>
                          <div className="font-extrabold text-[#0A192F] dark:text-slate-200 truncate">
                            {sch.university?.name || 'Multiple Partner Institutions'}
                          </div>
                          <div className="text-[10px] text-slate-500">{sch.university?.country?.name || 'Global'}</div>
                        </div>
                      </div>

                      {/* Criteria & Applicants Summary */}
                      <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400 flex-wrap">
                        <span>Min GPA: <strong className="text-[#0A192F] dark:text-white font-bold">{sch.minGpa?.toFixed(2)}</strong></span>
                        <span>Field: <strong className="text-[#0A192F] dark:text-white font-bold">{sch.fieldOfStudy}</strong></span>
                        <span>Applicants: <strong className="text-indigo-600 dark:text-indigo-400 font-extrabold">{sch._count?.applications || 0} students</strong></span>
                      </div>

                      {/* Admin Remarks if rejected */}
                      {isRejected && sch.adminRemarks && (
                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300">
                          <strong>Admin Feedback:</strong> {sch.adminRemarks}
                        </div>
                      )}
                    </div>

                    {/* Admin Actions */}
                    <div className="flex md:flex-col items-center justify-end gap-2 flex-shrink-0">
                      <button
                        onClick={() => setInspectedProposal(sch)}
                        className="px-3 py-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 shadow-2xs transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        <span>Inspect Dossier</span>
                      </button>

                      {isPending && (
                        <>
                          <button
                            onClick={() => handleApproveScholarship(sch.id)}
                            disabled={isActionLoading}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-50"
                          >
                            <Check className="w-4 h-4" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleOpenDeclineModal(sch)}
                            disabled={isActionLoading}
                            className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                          >
                            <X className="w-4 h-4" />
                            <span>Decline</span>
                          </button>
                        </>
                      )}

                      {isApproved && (
                        <button
                          onClick={() => handleOpenDeclineModal(sch)}
                          disabled={isActionLoading}
                          className="px-3.5 py-1.5 bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/50 text-slate-700 hover:text-rose-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 transition-colors"
                        >
                          Revoke / Decline
                        </button>
                      )}

                      {isRejected && (
                        <button
                          onClick={() => handleApproveScholarship(sch.id)}
                          disabled={isActionLoading}
                          className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-bold border border-emerald-200 dark:border-emerald-800 transition-colors"
                        >
                          Re-approve Listing
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteScholarship(sch.id)}
                        disabled={isActionLoading}
                        className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                        title="Delete scholarship from platform"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Student Applications Explorer */}
      {activeTab === 'applications' && (
        <div className="space-y-6">
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-extrabold text-[#0A192F] dark:text-white uppercase tracking-wider">
                  Global Student Applications Dossiers
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
                  Track which students have applied for which scholarships across all providers, inspect academic profiles, and monitor readiness scores.
                </p>
              </div>

              <div className="px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0A192F] dark:text-white shadow-2xs">
                Total Submissions: {applications.length}
              </div>
            </div>

            {/* Filter, Search & Sort */}
            <div className="flex flex-col md:flex-row md:items-center gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search student name, email, or target scholarship..."
                  value={applicationSearch}
                  onChange={e => setApplicationSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-2xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Stage:</span>
                <select
                  value={applicationFilter}
                  onChange={e => setApplicationFilter(e.target.value)}
                  className="text-xs font-bold p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white focus:outline-none shadow-2xs"
                >
                  <option value="ALL">All Stages</option>
                  <option value="Applied">Applied</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Interview">Interview</option>
                  <option value="Selected">Selected</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  Sort:
                </span>
                <select
                  value={applicationSort}
                  onChange={e => setApplicationSort(e.target.value as any)}
                  className="text-xs font-bold p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white focus:outline-none shadow-2xs"
                >
                  <option value="date">Latest Submission</option>
                  <option value="readiness">Highest Readiness Score</option>
                  <option value="gpa">Highest Student GPA</option>
                  <option value="name">Student Name (A-Z)</option>
                  <option value="scholarship">Scholarship Name (A-Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
            {sortedApplications.length === 0 ? (
              <div className="text-center py-16 text-slate-500 dark:text-slate-400 text-xs font-medium">
                No student applications match the query.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                  <thead className="bg-white dark:bg-slate-800/60 text-[11px] font-extrabold text-[#0A192F] dark:text-slate-400 uppercase tracking-wider border-b border-slate-200/90 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Student Candidate</th>
                      <th className="p-4">Academic Metrics</th>
                      <th className="p-4">Target Scholarship</th>
                      <th className="p-4">Provider / Host</th>
                      <th className="p-4">Readiness</th>
                      <th className="p-4">Application Stage</th>
                      <th className="p-4 text-right">Applied Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {sortedApplications.map(app => (
                      <tr key={app.id} className="hover:bg-white/70 dark:hover:bg-slate-800/40 transition-colors">
                        {/* Student Info */}
                        <td className="p-4">
                          <div className="font-extrabold text-[#0A192F] dark:text-white text-xs">
                            {app.student?.name || 'Usmaan Abdul Jaleel Shisha'}
                          </div>
                          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {app.student?.email}
                          </div>
                        </td>

                        {/* Academic Profile */}
                        <td className="p-4">
                          <div className="font-bold text-[#0A192F] dark:text-slate-200">
                            GPA: <span className="font-black text-indigo-600 dark:text-indigo-400">{app.student?.studentProfile?.gpa?.toFixed(2) || '3.85'}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {app.student?.studentProfile?.fieldOfStudy || 'Computer Science'} • {app.student?.studentProfile?.preferredDegree || 'Masters'}
                          </div>
                        </td>

                        {/* Scholarship */}
                        <td className="p-4 max-w-xs">
                          <div className="font-extrabold text-[#0A192F] dark:text-slate-200 truncate">
                            {app.scholarship?.title}
                          </div>
                          <div className="text-[11px] font-black text-emerald-700 dark:text-emerald-400">
                            {app.scholarship?.amount}
                          </div>
                        </td>

                        {/* Provider / Host */}
                        <td className="p-4">
                          <div className="font-bold text-[#0A192F] dark:text-slate-200 truncate">
                            {app.scholarship?.provider?.organizationName || app.scholarship?.university?.name || 'Direct Institution'}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {app.scholarship?.university?.country?.name || 'Global'}
                          </div>
                        </td>

                        {/* Readiness */}
                        <td className="p-4">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-black text-xs border border-indigo-200 dark:border-indigo-800">
                            {app.readinessScore || 90}%
                          </div>
                        </td>

                        {/* Status Stage */}
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 ${
                            app.status === 'Selected'
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                              : app.status === 'Shortlisted'
                              ? 'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-700'
                              : app.status === 'Interview'
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                              : app.status === 'Under Review'
                              ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-700'
                              : app.status === 'Rejected'
                              ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                          }`}>
                            {app.status}
                          </span>
                        </td>

                        {/* Applied Date */}
                        <td className="p-4 text-right text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                          {new Date(app.applicationDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Platform User Directory */}
      {activeTab === 'users' && (
        <div className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden space-y-4">
          <div className="p-6 border-b border-slate-200/80 dark:border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-extrabold text-[#0A192F] dark:text-white uppercase tracking-wider">
                  Platform User Directory
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">Toggle accreditation and verification badges on scholarship providers.</p>
              </div>

              <div className="px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0A192F] dark:text-white shadow-2xs">
                Total Users: {users.length}
              </div>
            </div>

            {/* Filter, Search & Sort */}
            <div className="flex flex-col md:flex-row md:items-center gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search user name, email, or organization..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-2xs"
                />
              </div>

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

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  Sort:
                </span>
                <select
                  value={userSort}
                  onChange={e => setUserSort(e.target.value as any)}
                  className="text-xs font-bold p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white focus:outline-none shadow-2xs"
                >
                  <option value="newest">Recently Joined</option>
                  <option value="name">Full Name (A-Z)</option>
                  <option value="email">Email Address (A-Z)</option>
                  <option value="role">Role</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-white dark:bg-slate-800/60 text-[11px] font-extrabold text-[#0A192F] dark:text-slate-400 uppercase tracking-wider border-b border-slate-200/90 dark:border-slate-800">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Profile Details</th>
                  <th className="p-4">Accreditation</th>
                  <th className="p-4 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {sortedUsers.map(u => (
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

      {/* Tab 5: Security Audit Trail */}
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

      {/* Tab 6: Monthly Audit Report & Executive Analytics */}
      {activeTab === 'reports' && (
        <MonthlyReportSegment
          role="ADMIN"
          analytics={analytics}
          scholarships={scholarships}
          applications={applications}
        />
      )}

      {/* Proposal Dossier Inspection Modal - Zero-peeking full screen portal */}
      {inspectedProposal && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectedProposal(null);
          }}
          className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
        >
          <div
            className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200/90 dark:border-slate-800 max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {inspectedProposal.approvalStatus === 'PENDING' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 flex items-center gap-1 shadow-2xs">
                      <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                      Pending Administrative Review
                    </span>
                  )}
                  {inspectedProposal.approvalStatus === 'APPROVED' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1 shadow-2xs">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      Approved & Active
                    </span>
                  )}
                  {inspectedProposal.approvalStatus === 'REJECTED' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700 flex items-center gap-1 shadow-2xs">
                      <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                      Declined
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white dark:bg-slate-800 text-[#0A192F] dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {inspectedProposal.degreeLevel} • {inspectedProposal.fundingType}
                  </span>
                </div>
                <h2 className="text-xl font-black text-[#0A192F] dark:text-white leading-tight">
                  {inspectedProposal.title}
                </h2>
              </div>
              <button
                onClick={() => setInspectedProposal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Meta dossier grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-1 shadow-2xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Provider Organization</div>
                <div className="font-extrabold text-[#0A192F] dark:text-white">
                  {inspectedProposal.provider?.organizationName || 'Direct Institution'}
                </div>
                <div className="text-[11px] text-slate-500">{inspectedProposal.provider?.email || 'N/A'}</div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-1 shadow-2xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Target University & Host</div>
                <div className="font-extrabold text-[#0A192F] dark:text-white">
                  {inspectedProposal.university?.name || 'Multiple Partner Universities'}
                </div>
                <div className="text-[11px] text-slate-500">{inspectedProposal.university?.country?.name || 'Global'}</div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-1 shadow-2xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Award Package & Coverage</div>
                <div className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                  {inspectedProposal.amount}
                </div>
                <div className="text-[11px] text-slate-500">{inspectedProposal.fundingType} Support</div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-1 shadow-2xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Academic Cutoffs</div>
                <div className="font-extrabold text-[#0A192F] dark:text-white">
                  Min CGPA: {inspectedProposal.minGpa?.toFixed(2)} • IELTS: {inspectedProposal.minIelts || 'N/A'}
                </div>
                <div className="text-[11px] text-slate-500">Field: {inspectedProposal.fieldOfStudy}</div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#0A192F] dark:text-slate-300">Program Description & Overview</div>
              <div className="p-3.5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-h-40 overflow-y-auto whitespace-pre-line shadow-2xs">
                {inspectedProposal.description}
              </div>
            </div>

            {/* Additional details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-1 shadow-2xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Eligible Regions</div>
                <div className="font-medium text-[#0A192F] dark:text-slate-200">{inspectedProposal.eligibleCountries || 'All Countries'}</div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-1 shadow-2xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Required Documents</div>
                <div className="font-medium text-[#0A192F] dark:text-slate-200">{inspectedProposal.requiredDocuments || 'TRANSCRIPT,CV,SOP,LOR'}</div>
              </div>
            </div>

            {/* Admin Decision Bar inside modal */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setInspectedProposal(null)}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Close Inspection
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {inspectedProposal.approvalStatus === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const target = inspectedProposal;
                        setInspectedProposal(null);
                        handleOpenDeclineModal(target);
                      }}
                      className="px-4 py-2.5 bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      <span>Decline Proposal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproveScholarship(inspectedProposal.id)}
                      disabled={actionLoadingId === inspectedProposal.id}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>Accept & Publish to Catalog</span>
                    </button>
                  </>
                )}

                {inspectedProposal.approvalStatus === 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = inspectedProposal;
                      setInspectedProposal(null);
                      handleOpenDeclineModal(target);
                    }}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-rose-50 text-rose-700 rounded-xl text-xs font-bold border border-slate-200 transition-colors"
                  >
                    Revoke / Decline
                  </button>
                )}

                {inspectedProposal.approvalStatus === 'REJECTED' && (
                  <button
                    type="button"
                    onClick={() => handleApproveScholarship(inspectedProposal.id)}
                    className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    <span>Re-approve Listing</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Decline Proposal Remarks Modal - Zero-peeking full screen portal */}
      {selectedProposalForDecline && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProposalForDecline(null);
          }}
          className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
        >
          <div
            className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200/90 dark:border-slate-800"
            role="dialog"
            aria-modal="true"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 text-xs font-extrabold border border-rose-300 dark:border-rose-700">
                <XCircle className="w-3.5 h-3.5" />
                <span>Decline Scholarship Proposal</span>
              </div>
              <h2 className="text-lg font-black text-[#0A192F] dark:text-white pt-1">
                {selectedProposalForDecline.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Submitted by: <strong className="text-[#0A192F] dark:text-slate-200">{selectedProposalForDecline.provider?.organizationName || 'Provider'}</strong>
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block">
                Administrative Feedback & Reason for Rejection
              </label>
              <textarea
                value={declineRemarks}
                onChange={e => setDeclineRemarks(e.target.value)}
                rows={4}
                placeholder="Explain the criteria, documentation, or eligibility requirements that need correction before this proposal can be approved..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 font-medium text-xs focus:outline-none focus:border-rose-500 shadow-2xs"
              />
              <p className="text-[11px] text-slate-500 font-medium">
                This notice will be visible on the provider's dashboard and dispatched via an in-app alert.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedProposalForDecline(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDecline}
                disabled={actionLoadingId === selectedProposalForDecline.id}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition-colors disabled:opacity-50"
              >
                {actionLoadingId === selectedProposalForDecline.id ? 'Declining...' : 'Confirm & Decline Proposal'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
