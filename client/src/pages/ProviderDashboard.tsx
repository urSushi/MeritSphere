import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.js';
import { Scholarship, Application } from '../types/index.js';
import { DeadlineBadge } from '../components/DeadlineBadge.js';
import { MonthlyReportSegment } from '../components/MonthlyReportSegment.js';
import {
  Building2,
  Plus,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Award,
  FileText,
  Search,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  Filter,
  Trash2,
  Edit3,
  BarChart3,
  LayoutDashboard,
  TrendingUp,
  SlidersHorizontal,
  GraduationCap,
  Calendar,
  Sparkles,
  ArrowUpDown
} from 'lucide-react';

export const ProviderDashboard: React.FC = () => {
  const { user } = useAuth();
  const [providerData, setProviderData] = useState<any>(null);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  // Tabs: overview | scholarships | applicants | reports
  const [activeTab, setActiveTab] = useState<'overview' | 'scholarships' | 'applicants' | 'reports'>('overview');

  // Search, Filters & Sorting for Scholarships
  const [scholarshipSearch, setScholarshipSearch] = useState('');
  const [scholarshipStatusFilter, setScholarshipStatusFilter] = useState<'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'>('ALL');
  const [scholarshipSort, setScholarshipSort] = useState<'newest' | 'deadline' | 'applicants' | 'gpa' | 'title'>('newest');

  // Search, Filters & Sorting for Applicants
  const [applicantSearch, setApplicantSearch] = useState('');
  const [applicantScholarshipFilter, setApplicantScholarshipFilter] = useState('ALL');
  const [applicantStatusFilter, setApplicantStatusFilter] = useState('ALL');
  const [applicantSort, setApplicantSort] = useState<'readiness' | 'gpa' | 'date' | 'name'>('readiness');

  // Create / Edit Scholarship Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingScholarshipId, setEditingScholarshipId] = useState<string | null>(null);
  const defaultFormState = {
    title: '',
    description: '',
    amount: 'Full Tuition + $1,500/mo Stipend',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'Computer Science, Engineering',
    minGpa: 3.3,
    minIelts: 6.5,
    minToefl: 90,
    applicationDeadline: '',
    eligibleCountries: 'All Developing & Partner Nations',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR'
  };
  const [createForm, setCreateForm] = useState(defaultFormState);
  const [creating, setCreating] = useState(false);

  // Status update modal for applicant
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [newStatus, setNewStatus] = useState<string>('Under Review');
  const [statusRemarks, setStatusRemarks] = useState<string>('');

  const handleOpenCreateModal = () => {
    setEditingScholarshipId(null);
    setCreateForm(defaultFormState);
    setShowCreateModal(true);
  };

  const handleOpenEditModal = (sch: Scholarship) => {
    setEditingScholarshipId(sch.id);
    let deadlineStr = '';
    if (sch.applicationDeadline) {
      try {
        deadlineStr = new Date(sch.applicationDeadline).toISOString().split('T')[0];
      } catch (e) {
        deadlineStr = '';
      }
    }
    setCreateForm({
      title: sch.title || '',
      description: sch.description || '',
      amount: sch.amount || '',
      fundingType: sch.fundingType || 'Full',
      degreeLevel: sch.degreeLevel || 'Masters',
      fieldOfStudy: sch.fieldOfStudy || 'All Fields',
      minGpa: sch.minGpa || 3.0,
      minIelts: sch.minIelts || 6.5,
      minToefl: sch.minToefl || 90,
      applicationDeadline: deadlineStr,
      eligibleCountries: sch.eligibleCountries || 'All Countries',
      requiredDocuments: sch.requiredDocuments || 'TRANSCRIPT,CV,SOP,LOR'
    });
    setShowCreateModal(true);
  };

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.provider.getDashboard(),
      api.provider.getScholarships(),
      api.provider.getApplicants()
    ])
      .then(([dash, schs, apps]) => {
        setProviderData(dash);
        setScholarships(schs);
        setApplicants(apps);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [user]);

  useEffect(() => {
    if (selectedApp || showCreateModal) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [selectedApp, showCreateModal]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      if (editingScholarshipId) {
        await api.provider.updateScholarship(editingScholarshipId, createForm);
        alert('Scholarship proposal revised and resubmitted to administrators for review!');
      } else {
        await api.provider.createScholarship(createForm);
        alert('Scholarship proposal submitted successfully! Awaiting administrative review before appearing in the student catalog.');
      }
      setShowCreateModal(false);
      setEditingScholarshipId(null);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to submit scholarship proposal');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteScholarship = async (id: string) => {
    if (!confirm('Are you sure you want to delete this scholarship listing?')) return;
    try {
      await api.provider.deleteScholarship(id);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  const handleStatusUpdate = async () => {
    if (!selectedApp) return;
    try {
      await api.applications.updateStatus(selectedApp.id, newStatus, statusRemarks);
      setSelectedApp(null);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  // Filtered & Sorted Scholarships
  const filteredScholarships = useMemo(() => {
    return scholarships
      .filter(s => {
        const matchesStatus = scholarshipStatusFilter === 'ALL' || s.approvalStatus === scholarshipStatusFilter;
        const matchesSearch = !scholarshipSearch.trim() ||
          s.title.toLowerCase().includes(scholarshipSearch.toLowerCase()) ||
          s.fieldOfStudy.toLowerCase().includes(scholarshipSearch.toLowerCase()) ||
          s.degreeLevel.toLowerCase().includes(scholarshipSearch.toLowerCase());
        return matchesStatus && matchesSearch;
      })
      .sort((a, b) => {
        if (scholarshipSort === 'newest') return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        if (scholarshipSort === 'deadline') return new Date(a.applicationDeadline).getTime() - new Date(b.applicationDeadline).getTime();
        if (scholarshipSort === 'applicants') return (b._count?.applications || 0) - (a._count?.applications || 0);
        if (scholarshipSort === 'gpa') return a.minGpa - b.minGpa;
        if (scholarshipSort === 'title') return a.title.localeCompare(b.title);
        return 0;
      });
  }, [scholarships, scholarshipSearch, scholarshipStatusFilter, scholarshipSort]);

  // Filtered & Sorted Applicants
  const filteredApplicants = useMemo(() => {
    return applicants
      .filter(app => {
        const matchesScholarship = applicantScholarshipFilter === 'ALL' || app.scholarshipId === applicantScholarshipFilter;
        const matchesStatus = applicantStatusFilter === 'ALL' || app.status === applicantStatusFilter;
        const q = applicantSearch.toLowerCase().trim();
        const matchesSearch = !q ||
          app.student?.name?.toLowerCase().includes(q) ||
          app.student?.email?.toLowerCase().includes(q) ||
          app.scholarship?.title?.toLowerCase().includes(q) ||
          app.student?.studentProfile?.skills?.toLowerCase().includes(q);
        return matchesScholarship && matchesStatus && matchesSearch;
      })
      .sort((a, b) => {
        if (applicantSort === 'readiness') return (b.readinessScore || 0) - (a.readinessScore || 0);
        if (applicantSort === 'gpa') return (b.student?.studentProfile?.gpa || 0) - (a.student?.studentProfile?.gpa || 0);
        if (applicantSort === 'date') return new Date(b.applicationDate || 0).getTime() - new Date(a.applicationDate || 0).getTime();
        if (applicantSort === 'name') return (a.student?.name || '').localeCompare(b.student?.name || '');
        return 0;
      });
  }, [applicants, applicantSearch, applicantScholarshipFilter, applicantStatusFilter, applicantSort]);

  const stats = providerData?.stats;
  const totalApps = stats?.totalApplications || applicants.length;
  const selectedCount = stats?.statusCounts?.['Selected'] || applicants.filter(a => a.status === 'Selected').length;
  const acceptanceRate = totalApps > 0 ? Math.round((selectedCount / totalApps) * 100) : 0;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 mt-2">Loading provider workspace...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Provider Organization Header */}
      <div className="no-print bg-[#F8FAFC] dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-white dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-slate-200 dark:border-indigo-800 flex items-center gap-1.5 shadow-2xs">
              <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Verified Institution Portal
            </span>
            {providerData?.provider?.isVerified && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-slate-200 dark:border-blue-800 flex items-center gap-1 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Accredited
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] dark:text-white tracking-tight">
            {providerData?.provider?.organizationName || 'Scholarship Provider Center'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-400 max-w-xl font-medium">
            Publish scholarship opportunities, set targeted academic criteria, evaluate incoming applicant dossiers, and broadcast status decisions.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-200 dark:shadow-none flex items-center justify-center gap-2 transition-all flex-shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Scholarship Proposal</span>
          </button>
        </div>
      </div>

      {/* KPI Counters (Overview Bar) */}
      <div className="no-print grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Approved & Live</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {providerData?.proposalStats?.approvedCount ?? scholarships.filter(s => s.approvalStatus === 'APPROVED').length}
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Pending Admin Review</div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
            {providerData?.proposalStats?.pendingCount ?? scholarships.filter(s => s.approvalStatus === 'PENDING').length}
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Total Candidates</div>
          <div className="text-2xl font-black text-[#0A192F] dark:text-white mt-1">{totalApps}</div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Selected Scholars</div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
            {selectedCount}
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Acceptance Rate</div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
            {acceptanceRate}%
          </div>
        </div>
      </div>

      {/* Main Tab Navigation Bar */}
      <div className="no-print flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold gap-2 sm:gap-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'overview'
              ? 'border-blue-600 text-[#0A192F] dark:text-blue-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard Overview</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('scholarships')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'scholarships'
              ? 'border-blue-600 text-[#0A192F] dark:text-blue-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Scholarship Listings ({scholarships.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('applicants')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'applicants'
              ? 'border-blue-600 text-[#0A192F] dark:text-blue-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Applicant Pipeline ({applicants.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'reports'
              ? 'border-blue-600 text-[#0A192F] dark:text-blue-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Monthly Audit Report</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-black">
            PDF / Print
          </span>
        </button>
      </div>

      {/* =========================================================================
          TAB 0: Dashboard Overview
          ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Action & Health Card */}
            <div className="lg:col-span-2 p-6 rounded-3xl bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-[#0A192F] dark:text-white">
                    Institutional Operations & Review Workflow
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Streamlined applicant dossier evaluation and scholarship distribution
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Active Provider
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('applicants');
                    setApplicantStatusFilter('Under Review');
                  }}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-left hover:border-blue-500 transition-colors shadow-2xs cursor-pointer"
                >
                  <Clock className="w-5 h-5 text-amber-500 mb-2" />
                  <div className="text-lg font-black text-[#0A192F] dark:text-white">
                    {stats?.statusCounts?.['Under Review'] || 0}
                  </div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Awaiting Decision</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Evaluate pending candidate dossiers</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('scholarships');
                    setScholarshipStatusFilter('APPROVED');
                  }}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-left hover:border-emerald-500 transition-colors shadow-2xs cursor-pointer"
                >
                  <CheckCircle className="w-5 h-5 text-emerald-500 mb-2" />
                  <div className="text-lg font-black text-[#0A192F] dark:text-white">
                    {scholarships.filter(s => s.approvalStatus === 'APPROVED').length}
                  </div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Live in Catalog</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Accepting student applications</div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('reports')}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-left hover:border-indigo-500 transition-colors shadow-2xs cursor-pointer"
                >
                  <BarChart3 className="w-5 h-5 text-indigo-500 mb-2" />
                  <div className="text-lg font-black text-[#0A192F] dark:text-white">
                    Audit Report
                  </div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Generate PDF</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Print or export monthly statistics</div>
                </button>
              </div>

              {/* Fast Activity Hint */}
              <div className="pt-2 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
                <span>Total Aid Funding Managed: <strong>Full Tuition + Living Stipends</strong></span>
                <span className="text-blue-600 dark:text-blue-400 font-bold">Standard Review Cycle: 14 Days</span>
              </div>
            </div>

            {/* Acceptance Funnel Circular Gauge Card */}
            <div className="p-6 rounded-3xl bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-sm font-black text-[#0A192F] dark:text-white uppercase tracking-wider">
                  Acceptance Yield
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                  Percentage of reviewed candidates selected for grant awards
                </p>
              </div>

              <div className="flex flex-col items-center justify-center py-2 space-y-2">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-200 dark:text-slate-800"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-indigo-600 dark:text-indigo-500 transition-all duration-1000 ease-out"
                      strokeDasharray={`${acceptanceRate}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-2xl font-black text-[#0A192F] dark:text-white">{acceptanceRate}%</span>
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Selected</span>
                  </div>
                </div>

                <div className="text-center text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                  <strong>{selectedCount}</strong> scholars awarded out of <strong>{totalApps}</strong> candidate submissions
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('reports')}
                className="w-full py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[#0A192F] dark:text-slate-200 rounded-xl text-xs font-bold text-center transition-colors shadow-2xs cursor-pointer"
              >
                View Detailed Monthly Audit Ledger →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 1: Scholarship Listings & Proposals (Sorted & Filtered)
          ========================================================================= */}
      {activeTab === 'scholarships' && (
        <div className="space-y-4">
          {/* Controls: Search, Filter Tabs & Sort Dropdown */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search scholarship listings by title or field..."
                value={scholarshipSearch}
                onChange={e => setScholarshipSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 text-xs font-semibold focus:outline-none focus:border-blue-500 shadow-2xs"
              />
            </div>

            {/* Status Filter Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap text-xs">
              {(['ALL', 'APPROVED', 'PENDING', 'REJECTED'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setScholarshipStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    scholarshipStatusFilter === st
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-500'
                  }`}
                >
                  {st === 'ALL' ? 'All Listings' : st === 'APPROVED' ? 'Live & Approved' : st === 'PENDING' ? 'Pending Review' : 'Declined'}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <select
                value={scholarshipSort}
                onChange={e => setScholarshipSort(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-[#0A192F] dark:text-white focus:outline-none shadow-2xs cursor-pointer"
              >
                <option value="newest">Sort by: Newest First</option>
                <option value="deadline">Sort by: Deadline (Soonest)</option>
                <option value="applicants">Sort by: Most Applicants</option>
                <option value="gpa">Sort by: Min GPA (Ascending)</option>
                <option value="title">Sort by: Title (A-Z)</option>
              </select>
            </div>
          </div>

          {filteredScholarships.length === 0 ? (
            <div className="text-center py-16 bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 space-y-3">
              <Building2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="text-sm font-bold text-[#0A192F] dark:text-slate-200">No matching scholarships found</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Try adjusting your search criteria or submit a new proposal.</p>
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
              >
                Submit Proposal
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredScholarships.map(sch => (
                <div
                  key={sch.id}
                  className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {sch.approvalStatus === 'PENDING' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 flex items-center gap-1 shadow-2xs">
                            <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            Pending Admin Review
                          </span>
                        )}
                        {sch.approvalStatus === 'APPROVED' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1 shadow-2xs">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            Approved & Live
                          </span>
                        )}
                        {sch.approvalStatus === 'REJECTED' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700 flex items-center gap-1 shadow-2xs">
                            <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                            Declined by Admin
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white dark:bg-indigo-950/60 text-[#0A192F] dark:text-indigo-300 border border-slate-200 dark:border-indigo-800 shadow-2xs">
                          {sch.degreeLevel} • {sch.fundingType}
                        </span>
                      </div>
                      <DeadlineBadge deadlineInfo={sch.deadlineInfo} />
                    </div>

                    <h3 className="text-base font-extrabold text-[#0A192F] dark:text-white leading-snug">
                      {sch.title}
                    </h3>

                    <div className="p-3 bg-white dark:bg-slate-800 rounded-xl text-xs space-y-1 border border-slate-200/80 dark:border-slate-700 shadow-2xs">
                      <div className="font-black text-emerald-700 dark:text-emerald-400">{sch.amount}</div>
                      <div className="text-slate-600 dark:text-slate-400 font-medium">
                        Min GPA: <strong className="text-[#0A192F] dark:text-slate-200 font-bold">{sch.minGpa.toFixed(2)}</strong> • Field: <strong className="text-[#0A192F] dark:text-slate-200 font-bold">{sch.fieldOfStudy}</strong>
                      </div>
                    </div>

                    {sch.approvalStatus === 'PENDING' && (
                      <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-800 dark:text-amber-300 font-medium flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Awaiting administrative review. Hidden from student search until approved.</span>
                      </div>
                    )}

                    {sch.approvalStatus === 'REJECTED' && sch.adminRemarks && (
                      <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-[11px] text-rose-800 dark:text-rose-300 font-medium space-y-2">
                        <div><strong>Administrative Feedback:</strong> {sch.adminRemarks}</div>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(sch)}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Revise & Resubmit Proposal</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0A192F] dark:text-slate-400">
                      {sch._count?.applications || 0} Candidates Applied
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(sch)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer"
                        title="Edit / Revise proposal"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteScholarship(sch.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        title="Delete scholarship proposal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 2: Applicant Review Pipeline (Sorted & Filtered)
          ========================================================================= */}
      {activeTab === 'applicants' && (
        <div className="space-y-4">
          {/* Controls Bar for Applicants */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search candidates by name, email, skills..."
                value={applicantSearch}
                onChange={e => setApplicantSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 text-xs font-semibold focus:outline-none focus:border-blue-500 shadow-2xs"
              />
            </div>

            {/* Filter by Scholarship Opportunity */}
            <select
              value={applicantScholarshipFilter}
              onChange={e => setApplicantScholarshipFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-[#0A192F] dark:text-white focus:outline-none shadow-2xs cursor-pointer max-w-xs truncate"
            >
              <option value="ALL">All Scholarship Programs</option>
              {scholarships.map(s => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>

            {/* Filter by Decision Status */}
            <select
              value={applicantStatusFilter}
              onChange={e => setApplicantStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-[#0A192F] dark:text-white focus:outline-none shadow-2xs cursor-pointer"
            >
              <option value="ALL">All Decision Stages</option>
              <option value="Under Review">Under Review</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected / Awarded</option>
              <option value="Rejected">Rejected</option>
            </select>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <select
                value={applicantSort}
                onChange={e => setApplicantSort(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-[#0A192F] dark:text-white focus:outline-none shadow-2xs cursor-pointer"
              >
                <option value="readiness">Sort by Readiness Score</option>
                <option value="gpa">Sort by Academic CGPA</option>
                <option value="date">Sort by Submission Date</option>
                <option value="name">Sort by Candidate Name</option>
              </select>
            </div>
          </div>

          <div className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-[#0A192F] dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Candidate Dossiers & Decision Funnel ({filteredApplicants.length})</span>
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                  Click "Review & Decision" to inspect portfolio, verified vault documents, and issue status updates.
                </p>
              </div>

              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                {selectedCount} Awarded
              </span>
            </div>

            {filteredApplicants.length === 0 ? (
              <div className="text-center py-16 text-slate-500 dark:text-slate-400 text-xs font-medium">
                No candidate applications match the selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                  <thead className="bg-white dark:bg-slate-800/60 text-[11px] font-extrabold text-[#0A192F] dark:text-slate-400 uppercase tracking-wider border-b border-slate-200/90 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Candidate Portfolio</th>
                      <th className="p-4">Applied Program</th>
                      <th className="p-4 text-center">CGPA</th>
                      <th className="p-4 text-center">Readiness Index</th>
                      <th className="p-4 text-center">Current Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {filteredApplicants.map(app => (
                      <tr key={app.id} className="hover:bg-white/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="p-4 font-bold text-[#0A192F] dark:text-white">
                          <div>{app.student?.name}</div>
                          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{app.student?.email}</div>
                          {app.student?.studentProfile?.skills && (
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-xs mt-0.5">
                              {app.student?.studentProfile?.skills}
                            </div>
                          )}
                        </td>
                        <td className="p-4 max-w-xs truncate font-bold text-[#0A192F] dark:text-slate-200">
                          {app.scholarship?.title}
                        </td>
                        <td className="p-4 text-center font-black text-[#0A192F] dark:text-slate-200">
                          {app.student?.studentProfile?.gpa?.toFixed(2) || '3.50'}
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full font-black text-[11px] ${
                            (app.readinessScore || 0) >= 80
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                              : (app.readinessScore || 0) >= 60
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                              : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                          }`}>
                            {app.readinessScore}%
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            app.status === 'Selected'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                              : app.status === 'Interview'
                              ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800'
                              : app.status === 'Shortlisted'
                              ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800'
                              : app.status === 'Rejected'
                              ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                              : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedApp(app);
                              setNewStatus(app.status);
                              setStatusRemarks(app.remarks || '');
                            }}
                            className="px-3.5 py-1.5 bg-white dark:bg-blue-950/60 hover:bg-slate-50 dark:hover:bg-blue-900/60 text-[#0A192F] dark:text-blue-300 rounded-xl font-bold border border-slate-200 dark:border-blue-800 shadow-2xs transition-colors cursor-pointer"
                          >
                            Review & Decision
                          </button>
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

      {/* =========================================================================
          TAB 3: Monthly Report Segment (Full Analytics, Funnels, Print/PDF)
          ========================================================================= */}
      {activeTab === 'reports' && (
        <MonthlyReportSegment
          role="PROVIDER"
          providerData={providerData}
          scholarships={scholarships}
          applications={applicants}
        />
      )}

      {/* Status Decision Modal */}
      {selectedApp && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedApp(null);
          }}
          className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
        >
          <div
            className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200/90 dark:border-slate-800"
            role="dialog"
            aria-modal="true"
          >
            <div>
              <div className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider">Candidate Dossier</div>
              <h2 className="text-lg font-black text-[#0A192F] dark:text-white mt-1">{selectedApp.student?.name}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Applying for: <span className="font-bold text-[#0A192F] dark:text-slate-200">{selectedApp.scholarship?.title}</span>
              </p>
            </div>

            {/* Academic Credentials Card */}
            <div className="grid grid-cols-2 gap-3 p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase">Academic CGPA</span>
                <div className="font-black text-base text-[#0A192F] dark:text-white">
                  {selectedApp.student?.studentProfile?.gpa?.toFixed(2) || '3.50'}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase">Language Score</span>
                <div className="font-bold text-sm text-[#0A192F] dark:text-white">
                  IELTS: {selectedApp.student?.studentProfile?.ieltsScore || '7.5'}
                </div>
              </div>
            </div>

            {/* Attached Documents */}
            <div>
              <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Attached Verified Vault Documents</label>
              <div className="space-y-1.5 max-h-32 overflow-y-auto border border-slate-200 dark:border-slate-700 p-2.5 rounded-xl bg-white dark:bg-slate-800 text-xs">
                {selectedApp.documents?.length === 0 ? (
                  <span className="text-slate-500 dark:text-slate-400 font-medium">No documents attached</span>
                ) : (
                  selectedApp.documents?.map(link => (
                    <div key={link.id} className="flex items-center justify-between">
                      <span className="font-bold text-[#0A192F] dark:text-slate-200">{link.document.title}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-extrabold uppercase">{link.document.docType.code}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Decision Status Dropdown */}
            <div>
              <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Update Status Stage</label>
              <select
                value={newStatus}
                onChange={e => setNewStatus(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-bold focus:outline-none cursor-pointer"
              >
                <option value="Under Review">Under Review</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Interview">Interview Scheduled</option>
                <option value="Selected">Selected / Awarded</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Feedback / Decision Remarks</label>
              <textarea
                value={statusRemarks}
                onChange={e => setStatusRemarks(e.target.value)}
                rows={3}
                placeholder="Interview scheduled for 25th. Meeting link dispatched via email..."
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium text-xs focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStatusUpdate}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
              >
                Save Decision
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Create Scholarship Modal */}
      {showCreateModal && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreateModal(false);
          }}
          className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
        >
          <div
            className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200/90 dark:border-slate-800 max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
          >
            <div>
              <h2 className="text-xl font-black text-[#0A192F] dark:text-white">
                {editingScholarshipId ? 'Revise & Resubmit Scholarship Proposal' : 'Submit Scholarship Proposal'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-1">
                {editingScholarshipId
                  ? 'Update your criteria, funding amount, or requirements based on administrative feedback and resubmit for review.'
                  : 'Your proposal will be reviewed by MeritSphere system administrators before being published live to students worldwide.'}
              </p>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Program Title</label>
                <input
                  required
                  type="text"
                  placeholder="E.g., Global Excellence Fellowship in STEM"
                  value={createForm.title}
                  onChange={e => setCreateForm({ ...createForm, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Target Degree</label>
                  <select
                    value={createForm.degreeLevel}
                    onChange={e => setCreateForm({ ...createForm, degreeLevel: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="Bachelors">Bachelor's</option>
                    <option value="Masters">Master's</option>
                    <option value="PhD">Doctorate / PhD</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Funding Type</label>
                  <select
                    value={createForm.fundingType}
                    onChange={e => setCreateForm({ ...createForm, fundingType: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="Full">Full Tuition + Stipend</option>
                    <option value="Partial">Partial Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Award Amount / Coverage</label>
                <input
                  required
                  type="text"
                  value={createForm.amount}
                  onChange={e => setCreateForm({ ...createForm, amount: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Min CGPA</label>
                  <input
                    type="number"
                    step="0.05"
                    value={createForm.minGpa}
                    onChange={e => setCreateForm({ ...createForm, minGpa: parseFloat(e.target.value) || 3.0 })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Min IELTS</label>
                  <input
                    type="number"
                    step="0.5"
                    value={createForm.minIelts}
                    onChange={e => setCreateForm({ ...createForm, minIelts: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Application Deadline</label>
                  <input
                    required
                    type="date"
                    value={createForm.applicationDeadline}
                    onChange={e => setCreateForm({ ...createForm, applicationDeadline: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-blue-500 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Description & Overview</label>
                <textarea
                  required
                  rows={3}
                  value={createForm.description}
                  onChange={e => setCreateForm({ ...createForm, description: e.target.value })}
                  placeholder="Provide comprehensive details regarding the scholarship scope, requirements, and benefits..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors cursor-pointer"
                >
                  {creating ? 'Submitting...' : editingScholarshipId ? 'Resubmit Proposal' : 'Submit for Review'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
