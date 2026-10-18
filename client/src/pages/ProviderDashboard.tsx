import React, { useState, useEffect } from 'react';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.js';
import { Scholarship, Application } from '../types/index.js';
import { DeadlineBadge } from '../components/DeadlineBadge.js';
import {
  Building2,
  Plus,
  Users,
  CheckCircle,
  Clock,
  Award,
  FileText,
  Search,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  Filter,
  Trash2
} from 'lucide-react';

export const ProviderDashboard: React.FC = () => {
  const { user } = useAuth();
  const [providerData, setProviderData] = useState<any>(null);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'scholarships' | 'applicants'>('scholarships');

  // Create Scholarship Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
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
  });
  const [creating, setCreating] = useState(false);

  // Status update modal for applicant
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [newStatus, setNewStatus] = useState<string>('Under Review');
  const [statusRemarks, setStatusRemarks] = useState<string>('');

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

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.provider.createScholarship(createForm);
      setShowCreateModal(false);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to publish scholarship');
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

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 mt-2">Loading provider workspace...</p>
      </div>
    );
  }

  const stats = providerData?.stats;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Provider Organization Header */}
      <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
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

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2 transition-all flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Publish New Scholarship</span>
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Active Programs</div>
          <div className="text-2xl font-black text-[#0A192F] dark:text-white mt-1">{stats?.totalScholarships || 0}</div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Total Applicants</div>
          <div className="text-2xl font-black text-[#0A192F] dark:text-white mt-1">{stats?.totalApplications || 0}</div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">In Review / Interview</div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
            {(stats?.statusCounts?.['Under Review'] || 0) + (stats?.statusCounts?.['Interview'] || 0)}
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Selected Scholars</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {stats?.statusCounts?.['Selected'] || 0}
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold gap-6">
        <button
          onClick={() => setActiveTab('scholarships')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'scholarships'
              ? 'border-blue-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <span>Published Scholarships ({scholarships.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('applicants')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'applicants'
              ? 'border-blue-600 text-[#0A192F] dark:text-indigo-400 font-extrabold'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0A192F] dark:hover:text-slate-200'
          }`}
        >
          <span>Applicant Review Pipeline ({applicants.length})</span>
        </button>
      </div>

      {/* Tab 1: Published Scholarships */}
      {activeTab === 'scholarships' && (
        <div className="space-y-4">
          {scholarships.length === 0 ? (
            <div className="text-center py-16 bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 space-y-3">
              <Building2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="text-sm font-bold text-[#0A192F] dark:text-slate-200">No scholarships published yet</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Post your first scholarship to start receiving candidate applications.</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                Create Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {scholarships.map(sch => (
                <div
                  key={sch.id}
                  className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white dark:bg-indigo-950/60 text-[#0A192F] dark:text-indigo-300 border border-slate-200 dark:border-indigo-800 shadow-2xs">
                        {sch.degreeLevel} • {sch.fundingType}
                      </span>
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
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0A192F] dark:text-slate-400">
                      {sch._count?.applications || 0} Applicants
                    </span>
                    <button
                      onClick={() => handleDeleteScholarship(sch.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50"
                      title="Delete scholarship"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Applicant Review Pipeline */}
      {activeTab === 'applicants' && (
        <div className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#0A192F] dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Incoming Candidates
            </h2>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Click "Review & Decision" to update stage or add interview notes.
            </span>
          </div>

          {applicants.length === 0 ? (
            <div className="text-center py-16 text-slate-500 dark:text-slate-400 text-xs font-medium">
              No applications submitted yet for your listings.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                <thead className="bg-white dark:bg-slate-800/60 text-[11px] font-extrabold text-[#0A192F] dark:text-slate-400 uppercase tracking-wider border-b border-slate-200/90 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Applicant</th>
                    <th className="p-4">Scholarship</th>
                    <th className="p-4">Academic CGPA</th>
                    <th className="p-4">Readiness</th>
                    <th className="p-4">Current Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                  {applicants.map(app => (
                    <tr key={app.id} className="hover:bg-white/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 font-bold text-[#0A192F] dark:text-white">
                        {app.student?.name}
                        <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{app.student?.email}</div>
                      </td>
                      <td className="p-4 max-w-xs truncate font-bold text-[#0A192F] dark:text-slate-200">
                        {app.scholarship?.title}
                      </td>
                      <td className="p-4 font-black text-[#0A192F] dark:text-slate-200">
                        {app.student?.studentProfile?.gpa?.toFixed(2) || '3.50'}
                      </td>
                      <td className="p-4 font-black text-indigo-600 dark:text-indigo-400">
                        {app.readinessScore}%
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          app.status === 'Selected'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                            : app.status === 'Interview'
                            ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300'
                            : app.status === 'Under Review'
                            ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                            : app.status === 'Rejected'
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedApp(app);
                            setNewStatus(app.status);
                            setStatusRemarks(app.remarks || '');
                          }}
                          className="px-3 py-1.5 bg-white dark:bg-indigo-950/60 hover:bg-slate-50 dark:hover:bg-indigo-900/60 text-[#0A192F] dark:text-indigo-300 rounded-lg font-bold border border-slate-200 dark:border-indigo-800 shadow-2xs"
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
      )}

      {/* Status Decision Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200/90 dark:border-slate-800">
            <div>
              <div className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Candidate Dossier</div>
              <h2 className="text-lg font-black text-[#0A192F] dark:text-white mt-1">{selectedApp.student?.name}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Applying for: <span className="font-bold text-[#0A192F] dark:text-slate-200">{selectedApp.scholarship?.title}</span>
              </p>
            </div>

            {/* Attached Documents */}
            <div>
              <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Attached Documents</label>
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
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-bold focus:outline-none"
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
              <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Feedback / Interview Instructions</label>
              <textarea
                value={statusRemarks}
                onChange={e => setStatusRemarks(e.target.value)}
                rows={3}
                placeholder="Interview scheduled for 25th Oct. Join link will be emailed..."
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium text-xs focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                Save Decision
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Scholarship Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200/90 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-black text-[#0A192F] dark:text-white">Publish Scholarship Opportunity</h2>
            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Program Title</label>
                <input
                  required
                  type="text"
                  placeholder="E.g., Global Excellence Fellowship in STEM"
                  value={createForm.title}
                  onChange={e => setCreateForm({ ...createForm, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Target Degree</label>
                  <select
                    value={createForm.degreeLevel}
                    onChange={e => setCreateForm({ ...createForm, degreeLevel: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none"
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
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none"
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
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-indigo-500"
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
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Min IELTS</label>
                  <input
                    type="number"
                    step="0.5"
                    value={createForm.minIelts}
                    onChange={e => setCreateForm({ ...createForm, minIelts: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Application Deadline</label>
                  <input
                    required
                    type="date"
                    value={createForm.applicationDeadline}
                    onChange={e => setCreateForm({ ...createForm, applicationDeadline: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-indigo-500"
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
                  placeholder="Outline benefits, research requirements, and selection process..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold disabled:opacity-50"
                >
                  {creating ? 'Publishing...' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
