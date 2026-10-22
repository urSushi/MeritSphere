import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.js';
import { Scholarship, Document } from '../types/index.js';
import { ReadinessRing } from '../components/ReadinessRing.js';
import { ReadinessChecklist } from '../components/ReadinessChecklist.js';
import { DeadlineBadge } from '../components/DeadlineBadge.js';
import { EligibilityBadge } from '../components/EligibilityBadge.js';
import {
  Building,
  GraduationCap,
  Calendar,
  Globe,
  Award,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ExternalLink,
  ShieldCheck,
  Bookmark,
  Send,
  Flag,
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const ScholarshipDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Incorrect Deadline');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  // Student Vault docs for application linking
  const [userDocs, setUserDocs] = useState<Document[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [appRemarks, setAppRemarks] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.scholarships.getById(id)
      .then(sch => {
        setScholarship(sch);
        setIsSaved(sch.isSaved || false);
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    if (user?.role === 'STUDENT') {
      api.documents.getAll()
        .then(docs => {
          setUserDocs(docs);
          // Preselect all non-expired docs
          setSelectedDocIds(docs.filter(d => !d.isExpired).map(d => d.id));
        })
        .catch(console.error);
    }
  }, [id, user]);

  // Ensure scroll is at the very top whenever the scholarship or loading state changes
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }, [id, loading]);

  useEffect(() => {
    if (showApplyModal || showReportModal) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [showApplyModal, showReportModal]);

  const handleToggleSave = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!id) return;
    try {
      const res = await api.student.toggleSave(id);
      setIsSaved(res.isSaved);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApply = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!id) return;

    setApplying(true);
    try {
      await api.applications.submitOrSave({
        scholarshipId: id,
        status: 'Applied',
        remarks: appRemarks || 'Submitted through MeritSphere portal with verified credentials.',
        documentIds: selectedDocIds
      });

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      setShowApplyModal(false);
      // Refresh scholarship data
      const refreshed = await api.scholarships.getById(id);
      setScholarship(refreshed);
    } catch (err: any) {
      alert(err.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      await api.scholarships.report(id, reportReason, reportDetails);
      setReportSuccess(true);
      setTimeout(() => {
        setShowReportModal(false);
        setReportSuccess(false);
      }, 2000);
    } catch (err: any) {
      alert('Failed to submit report');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 mt-2">Loading scholarship details & eligibility verification...</p>
      </div>
    );
  }

  if (!scholarship) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-3">
        <h2 className="text-lg font-bold text-slate-800">Scholarship Not Found</h2>
        <Link to="/scholarships" className="text-xs text-indigo-600 font-semibold hover:underline">
          Return to Scholarships Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/scholarships"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Search</span>
        </Link>
      </div>

      {/* Main Header Banner */}
      <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white dark:bg-indigo-950/60 text-[#0A192F] dark:text-indigo-300 border border-slate-200 dark:border-indigo-800 shadow-2xs">
                {scholarship.degreeLevel} Program
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800 shadow-2xs">
                {scholarship.fundingType} Funding
              </span>
              <DeadlineBadge deadlineInfo={scholarship.deadlineInfo} />
              {scholarship.isVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Verified Provider
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-[#0A192F] dark:text-white tracking-tight">
              {scholarship.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Building className="w-4 h-4 text-slate-500" />
                {scholarship.university?.name || scholarship.provider?.organizationName}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Globe className="w-4 h-4 text-slate-500" />
                {scholarship.university?.country?.name || 'International'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-slate-500" />
                Deadline: {new Date(scholarship.applicationDeadline).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Action Box */}
          <div className="flex flex-col sm:flex-row md:flex-col items-stretch gap-2.5 flex-shrink-0">
            {scholarship.applicationStatus ? (
              <div className="p-4 rounded-2xl bg-white dark:bg-indigo-950/50 border border-slate-200 dark:border-indigo-800 text-center shadow-2xs">
                <div className="text-[11px] font-bold text-blue-600 dark:text-indigo-400 uppercase tracking-wider">
                  Application Status
                </div>
                <div className="text-sm font-black text-[#0A192F] dark:text-indigo-200 mt-1">
                  {scholarship.applicationStatus}
                </div>
                <Link
                  to="/dashboard"
                  className="mt-2 block text-xs font-bold text-blue-600 dark:text-indigo-400 hover:underline"
                >
                  View in Dashboard →
                </Link>
              </div>
            ) : (
              <button
                onClick={() => {
                  if (!user) navigate('/login');
                  else setShowApplyModal(true);
                }}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-2xs flex items-center justify-center gap-2 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Apply / Track</span>
              </button>
            )}

            <button
              onClick={handleToggleSave}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors shadow-2xs ${
                isSaved
                  ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                  : 'bg-white dark:bg-slate-800 text-[#0A192F] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-rose-600' : ''}`} />
              <span>{isSaved ? 'Saved to Bookmarks' : 'Save for Later'}</span>
            </button>

            <a
              href={scholarship.officialLink}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-indigo-400 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <span>Official Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Grid: Details vs Smart Eligibility & Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Details, Award Package, Requirements */}
        <div className="lg:col-span-2 space-y-6">
          {/* Award Overview Card */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-3">
            <h2 className="text-sm font-black text-[#0A192F] dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Award &amp; Financial Coverage
            </h2>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {scholarship.amount}
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-400 leading-relaxed font-medium">
              Provides comprehensive assistance designed to support full-time studies including tuition coverage, health insurance, and applicable living allowances.
            </p>
          </div>

          {/* Description */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-3">
            <h2 className="text-sm font-black text-[#0A192F] dark:text-white uppercase tracking-wider">
              About the Opportunity
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line font-medium">
              {scholarship.description}
            </p>
          </div>

          {/* Requirements & Criteria Table */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
            <h2 className="text-sm font-black text-[#0A192F] dark:text-white uppercase tracking-wider">
              Eligibility &amp; Academic Specifications
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-2xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold block text-[11px]">Minimum CGPA</span>
                <span className="text-sm font-black text-[#0A192F] dark:text-white mt-0.5 block">{scholarship.minGpa.toFixed(2)} on a 4.0 scale</span>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-2xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold block text-[11px]">Academic Field</span>
                <span className="text-sm font-black text-[#0A192F] dark:text-white mt-0.5 block">{scholarship.fieldOfStudy}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-2xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold block text-[11px]">Degree Level</span>
                <span className="text-sm font-black text-[#0A192F] dark:text-white mt-0.5 block">{scholarship.degreeLevel}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-2xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold block text-[11px]">English Language Cut-off</span>
                <span className="text-sm font-black text-[#0A192F] dark:text-white mt-0.5 block">
                  {scholarship.minIelts ? `IELTS ${scholarship.minIelts}+` : ''}
                  {scholarship.minIelts && scholarship.minToefl ? ' or ' : ''}
                  {scholarship.minToefl ? `TOEFL ${scholarship.minToefl}+` : ''}
                  {!scholarship.minIelts && !scholarship.minToefl ? 'None specified' : ''}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 sm:col-span-2 shadow-2xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold block text-[11px]">Eligible Nationalities</span>
                <span className="text-sm font-black text-[#0A192F] dark:text-white mt-0.5 block">{scholarship.eligibleCountries}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 sm:col-span-2 shadow-2xs">
                <span className="text-slate-500 dark:text-slate-400 font-bold block text-[11px]">Required Documents</span>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {scholarship.requiredDocuments.split(',').map((code) => (
                    <span key={code} className="px-2 py-0.5 rounded-md bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#0A192F] dark:text-slate-300 font-bold text-[11px]">
                      {code.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Report Incorrect Info Link */}
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-500 pt-2 font-medium">
            <span>Last updated: {scholarship.createdAt ? new Date(scholarship.createdAt).toLocaleDateString() : 'Recently'}</span>
            <button
              onClick={() => setShowReportModal(true)}
              className="flex items-center gap-1 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report Incorrect Information</span>
            </button>
          </div>
        </div>

        {/* Right Col: Intelligent Eligibility & Readiness Sidebar */}
        <div className="space-y-6">
          {/* Intelligent Match Score Card */}
          {scholarship.matchResult && (
            <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-indigo-900/50 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#0A192F] dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600 dark:text-indigo-400" />
                  Personal Match
                </span>
                <span className="text-lg font-black text-blue-600 dark:text-indigo-400">
                  {scholarship.matchResult.percentage}%
                </span>
              </div>

              <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2">
                <div
                  className="bg-blue-600 dark:bg-indigo-500 h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${scholarship.matchResult.percentage}%` }}
                />
              </div>

              <div className="space-y-2 text-xs font-medium">
                <div className="font-bold text-[11px] uppercase tracking-wider text-[#0A192F] dark:text-white">
                  Why this matches you:
                </div>
                {scholarship.matchResult.reasons.map((r, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    <span className="text-blue-600 dark:text-indigo-400 font-black">•</span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Automated Eligibility Checker Card */}
          {scholarship.eligibilityResult ? (
            <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#0A192F] dark:text-white uppercase tracking-wider">
                  Eligibility Status
                </span>
                <EligibilityBadge
                  status={scholarship.eligibilityResult.status}
                  percentage={scholarship.eligibilityResult.percentage}
                />
              </div>

              {/* Matched list */}
              {scholarship.eligibilityResult.matchedCriteria.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                    Matched Requirements ({scholarship.eligibilityResult.matchedCriteria.length})
                  </div>
                  {scholarship.eligibilityResult.matchedCriteria.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Missing list */}
              {scholarship.eligibilityResult.missingCriteria.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider">
                    Missing / Unmet ({scholarship.eligibilityResult.missingCriteria.length})
                  </div>
                  {scholarship.eligibilityResult.missingCriteria.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-rose-800 dark:text-rose-300 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : !user ? (
            <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-blue-600 dark:text-indigo-400 mx-auto" />
              <h3 className="text-sm font-black text-[#0A192F] dark:text-white">Sign in to check eligibility</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Connect your academic profile to automatically compare your CGPA, IELTS, and background with this scholarship.
              </p>
              <Link
                to="/login"
                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 shadow-2xs"
              >
                Sign In / Demo Login
              </Link>
            </div>
          ) : null}

          {/* Application Readiness Meter Card */}
          {scholarship.readinessResult && (
            <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#0A192F] dark:text-white uppercase tracking-wider">
                  Application Readiness
                </span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  Level: <strong className="text-[#0A192F] dark:text-white">{scholarship.readinessResult.level}</strong>
                </span>
              </div>

              <div className="flex items-center justify-center py-2">
                <ReadinessRing score={scholarship.readinessResult.score} size={110} />
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Personalized Checklist:
                </div>
                <ReadinessChecklist items={scholarship.readinessResult.items} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Apply / Track Modal */}
      {showApplyModal && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowApplyModal(false);
          }}
          className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
        >
          <div
            className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200/90 dark:border-slate-800"
            role="dialog"
            aria-modal="true"
          >
            <div>
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Application Submission
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                Apply for {scholarship.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Select documents from your secure Document Vault to link with this application.
              </p>
            </div>

            {/* Document checklist */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  Attach Verified Documents ({selectedDocIds.length} selected):
                </label>
                <Link
                  to="/documents"
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  + Upload from PC
                </Link>
              </div>

              {userDocs.length === 0 ? (
                <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-300">
                  No documents found in vault. You can still submit now and upload later.
                </div>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-2 border border-slate-200 dark:border-slate-700 rounded-xl p-2">
                  {userDocs.map(doc => {
                    const isChecked = selectedDocIds.includes(doc.id);
                    return (
                      <label
                        key={doc.id}
                        className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                          isChecked ? 'bg-indigo-50/60 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedDocIds(prev => [...prev, doc.id]);
                              else setSelectedDocIds(prev => prev.filter(x => x !== doc.id));
                            }}
                            className="rounded text-indigo-600"
                          />
                          <div>
                            <div className="font-semibold text-slate-800 dark:text-slate-200">{doc.title}</div>
                            <div className="text-[10px] text-slate-400 dark:text-slate-500">{doc.docType.name}</div>
                          </div>
                        </div>
                        {doc.isExpired && (
                          <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-1.5 py-0.5 rounded">
                            Expired
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Application Notes */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Applicant Notes / Motivation Snapshot
              </label>
              <textarea
                value={appRemarks}
                onChange={(e) => setAppRemarks(e.target.value)}
                rows={3}
                placeholder="Add optional notes for your application tracking records..."
                className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={applying}
                onClick={handleApply}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 dark:shadow-none flex items-center gap-2 disabled:opacity-50"
              >
                {applying ? 'Submitting...' : 'Confirm Application'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Report Modal */}
      {showReportModal && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowReportModal(false);
          }}
          className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
        >
          <div
            className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl border border-slate-200/90 dark:border-slate-800"
            role="dialog"
            aria-modal="true"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Flag className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              Report Opportunity
            </h2>

            {reportSuccess ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-800 dark:text-emerald-300 font-semibold text-center">
                Report logged for administrative audit. Thank you!
              </div>
            ) : (
              <form onSubmit={handleReport} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Issue Category</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="Incorrect Deadline">Incorrect / Expired Deadline</option>
                    <option value="Broken Official Link">Broken Official Link</option>
                    <option value="Misleading Requirements">Misleading Eligibility Requirements</option>
                    <option value="Suspicious Provider">Suspicious or Unverified Provider</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Details</label>
                  <textarea
                    required
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    rows={3}
                    placeholder="Provide context or corrected source link..."
                    className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
