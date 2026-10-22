import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/index.js';
import { Application, Scholarship, Achievement, RoadmapData } from '../types/index.js';
import { ReadinessRing } from '../components/ReadinessRing.js';
import { DeadlineBadge } from '../components/DeadlineBadge.js';
import { ScholarshipMatchSimulator } from '../components/ScholarshipMatchSimulator.js';
import { SmartWorkloadPlanner } from '../components/SmartWorkloadPlanner.js';
import {
  GraduationCap,
  Sparkles,
  Award,
  Clock,
  FileText,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  MapPin,
  Calendar,
  Compass,
  Send,
  Globe,
  FolderCheck,
  User,
  Plus,
  MessageSquare,
  Upload,
  Sliders,
  ListChecks,
  Target
} from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();

  const [dashboardData, setDashboardData] = useState<any>(null);
  const [matches, setMatches] = useState<Scholarship[]>([]);
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  // Active view tab: OVERVIEW | PLANNER | SIMULATOR
  const [dashboardTab, setDashboardTab] = useState<'OVERVIEW' | 'PLANNER' | 'SIMULATOR'>('OVERVIEW');

  // Profile Edit modal
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    gpa: user?.studentProfile?.gpa || 3.5,
    fieldOfStudy: user?.studentProfile?.fieldOfStudy || 'Computer Science',
    educationLevel: user?.studentProfile?.educationLevel || 'Undergraduate',
    preferredDegree: user?.studentProfile?.preferredDegree || 'Masters',
    preferredCountry: user?.studentProfile?.preferredCountry || 'Germany, United States',
    ieltsScore: user?.studentProfile?.ieltsScore || 7.5,
    toeflScore: user?.studentProfile?.toeflScore || 100,
    skills: user?.studentProfile?.skills || '',
    achievements: user?.studentProfile?.achievements || ''
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.student.getDashboard(),
      api.student.getMatches(),
      api.student.getRoadmap(),
      api.student.getAchievements()
    ])
      .then(([dash, matchRes, roadRes, achRes]) => {
        setDashboardData(dash);
        setMatches(matchRes.matches.slice(0, 3));
        setRoadmap(roadRes);
        setAchievements(achRes.achievements);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [user]);

  useEffect(() => {
    if (showEditProfile) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [showEditProfile]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.student.updateProfile(profileForm);
      await refreshUser();
      setShowEditProfile(false);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 mt-2">Loading your personal student portal...</p>
      </div>
    );
  }

  const profile = user?.studentProfile;
  const completionPercentage = profile?.completionPercentage || 60;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-3xl p-6 sm:p-8 text-[#0A192F] dark:text-white relative overflow-hidden shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Student Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0A192F] dark:text-white">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
            Targeting <strong className="text-[#0A192F] dark:text-white">{profile?.preferredDegree}</strong> in <strong className="text-[#0A192F] dark:text-white">{profile?.fieldOfStudy}</strong> with a <strong className="text-[#0A192F] dark:text-white">{profile?.gpa.toFixed(2)} CGPA</strong>. Keep track of verified deadlines and application readiness below.
          </p>
        </div>

        {/* Profile Completion Dial */}
        <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-4 rounded-2xl flex items-center gap-4 flex-shrink-0 shadow-xs">
          <ReadinessRing score={completionPercentage} size={70} strokeWidth={7} />
          <div>
            <div className="text-xs font-bold text-[#0A192F] dark:text-white">Profile Strength</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 font-semibold">
              {completionPercentage >= 80 ? 'Optimal Matching' : 'Add test scores & CV'}
            </div>
            <button
              onClick={() => setShowEditProfile(true)}
              className="mt-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>Edit Profile</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Metric Counters Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-xs">
          <div className="metric-label text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">Active Applications</div>
          <h3 className="metric-number text-2xl font-black text-[#0A192F] dark:text-white mt-1">{dashboardData?.stats?.totalApplications || 0}</h3>
          <div className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-1">Across 9 lifecycle stages</div>
        </div>

        <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-xs">
          <div className="metric-label text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">Bookmarked</div>
          <h3 className="metric-number text-2xl font-black text-[#0A192F] dark:text-white mt-1">{dashboardData?.stats?.savedCount || 0}</h3>
          <div className="text-[11px] text-slate-700 dark:text-slate-300 font-bold mt-1">Saved for review</div>
        </div>

        <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-xs flex flex-col justify-between">
          <div>
            <div className="metric-label text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">Document Vault</div>
            <h3 className="metric-number text-2xl font-black text-[#0A192F] dark:text-white mt-1">{dashboardData?.stats?.documentsCount || 0}</h3>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold mt-1">Verified &amp; Reusable</div>
          </div>
          <Link
            to="/documents"
            className="mt-2.5 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload from PC</span>
          </Link>
        </div>

        <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-xs">
          <div className="metric-label text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">Badges Earned</div>
          <h3 className="metric-number text-2xl font-black text-[#0A192F] dark:text-white mt-1">{dashboardData?.stats?.achievementsCount || 0}</h3>
          <div className="text-[11px] text-amber-600 dark:text-amber-400 font-bold mt-1">Progression Milestones</div>
        </div>
      </div>

      {/* View Switcher Navigation Bar */}
      <div className="flex items-center gap-2 border-b border-slate-300 dark:border-slate-700 pb-3 flex-wrap">
        <button
          type="button"
          onClick={() => setDashboardTab('OVERVIEW')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            dashboardTab === 'OVERVIEW'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-[#EEF2F6] dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-[#0A192F] dark:hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Dashboard Overview</span>
        </button>

        <button
          type="button"
          onClick={() => setDashboardTab('PLANNER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            dashboardTab === 'PLANNER'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-[#EEF2F6] dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-[#0A192F] dark:hover:text-white'
          }`}
        >
          <ListChecks className="w-4 h-4 text-rose-500" />
          <span>Smart Workload Planner</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 font-black">
            Action Plan
          </span>
        </button>

        <button
          type="button"
          onClick={() => setDashboardTab('SIMULATOR')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            dashboardTab === 'SIMULATOR'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-[#EEF2F6] dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-[#0A192F] dark:hover:text-white'
          }`}
        >
          <Sliders className="w-4 h-4 text-blue-500" />
          <span>Match Simulator</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 font-black">
            Scenario Engine
          </span>
        </button>
      </div>

      {/* Tab View: Planner */}
      {dashboardTab === 'PLANNER' && (
        <SmartWorkloadPlanner onPlanUpdated={loadData} />
      )}

      {/* Tab View: Simulator */}
      {dashboardTab === 'SIMULATOR' && (
        <ScholarshipMatchSimulator profile={user?.studentProfile} onGoalSaved={refreshUser} />
      )}

      {/* Tab View: Overview */}
      {dashboardTab === 'OVERVIEW' && (
        <div className="space-y-8">
          {/* Workload Planner Component */}
          <SmartWorkloadPlanner onPlanUpdated={loadData} />

          {/* Interactive Match Simulator CTA Banner */}
          <div className="bg-[#EEF2F6] dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-1.5 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold">
                <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>What-If Projections</span>
              </div>
              <h3 className="text-lg font-black text-[#0A192F] dark:text-white">
                Wondering which scholarships unlock if you raise your CGPA or IELTS?
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                Use the Scholarship Match Simulator to test higher credentials, analyze specific barrier requirements, and project newly accessible opportunities in real time.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDashboardTab('SIMULATOR')}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-2xs transition-colors flex-shrink-0 cursor-pointer"
            >
              <span>Launch Match Simulator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

      {/* Main Grid: Applications & Deadlines vs Roadmap & Matches */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Cols: Applications & Deadlines */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Applications Section */}
          <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-300 dark:border-slate-700 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-300 dark:border-slate-700">
              <h2 className="text-base font-black text-[#0A192F] dark:text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-blue-600 dark:text-indigo-400" />
                Your Application Status Tracker
              </h2>
              <Link
                to="/scholarships"
                className="text-xs font-bold text-blue-600 dark:text-indigo-400 hover:text-blue-800 dark:hover:text-indigo-300 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Apply New
              </Link>
            </div>

            {dashboardData?.recentApplications?.length === 0 ? (
              <div className="text-center py-10 text-slate-500 dark:text-slate-500 text-xs font-medium">
                No applications submitted yet. Browse scholarships to start applying!
              </div>
            ) : (
              <div className="space-y-3">
                {dashboardData?.recentApplications?.map((app: Application) => (
                  <div
                    key={app.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-indigo-600 bg-white dark:bg-slate-800/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black shadow-2xs ${
                          app.status === 'Selected'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                            : app.status === 'Interview'
                            ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 animate-pulse'
                            : app.status === 'Under Review'
                            ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                            : app.status === 'Rejected'
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                        }`}>
                          {app.status}
                        </span>
                        <DeadlineBadge deadlineInfo={app.scholarship?.deadlineInfo} />
                      </div>

                      <Link
                        to={`/scholarships/${app.scholarship?.id}`}
                        className="text-sm font-black text-[#0A192F] dark:text-white hover:text-blue-600 dark:hover:text-indigo-400 transition-colors block"
                      >
                        {app.scholarship?.title}
                      </Link>

                      <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {app.scholarship?.university?.name || app.scholarship?.provider?.organizationName}
                      </div>

                      {app.remarks && (
                        <p className="text-[11px] text-slate-700 dark:text-slate-300 italic bg-[#F8FAFC] dark:bg-slate-800 p-2 rounded-lg mt-2 flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 font-medium">
                          <MessageSquare className="w-3 h-3 text-slate-500 flex-shrink-0" />
                          <span>"{app.remarks}"</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center sm:flex-col items-end gap-2 flex-shrink-0">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500 dark:text-slate-500 font-bold uppercase">Readiness</div>
                        <div className="text-sm font-black text-blue-600 dark:text-indigo-400">{app.readinessScore}%</div>
                      </div>
                      <Link
                        to={`/scholarships/${app.scholarship?.id}`}
                        className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-indigo-400 rounded-lg text-xs font-bold transition-colors border border-slate-200 dark:border-slate-700 shadow-2xs"
                      >
                        Inspect
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Deadlines Timeline */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <h2 className="text-base font-black text-[#0A192F] dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              Smart Deadline Countdown & Timeline
            </h2>

            {dashboardData?.upcomingDeadlines?.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-500 font-medium">No active applications currently scheduled.</p>
            ) : (
              <div className="space-y-3">
                {dashboardData?.upcomingDeadlines?.map((d: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs shadow-2xs"
                  >
                    <div className="space-y-0.5">
                      <Link
                        to={`/scholarships/${d.scholarshipId}`}
                        className="font-black text-[#0A192F] dark:text-slate-200 hover:text-blue-600 dark:hover:text-indigo-400 block"
                      >
                        {d.title}
                      </Link>
                      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-500">
                        Deadline: {d.deadlineInfo.formatted}
                      </div>
                    </div>
                    <DeadlineBadge deadlineInfo={d.deadlineInfo} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Personalized Matches */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-[#0A192F] dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600 dark:text-purple-400" />
                Top Recommended Scholarships for You
              </h2>
              <Link to="/scholarships" className="text-xs font-bold text-blue-600 dark:text-indigo-400 hover:underline">
                View All Matches →
              </Link>
            </div>

            <div className="space-y-3">
              {matches.map(sch => (
                <div
                  key={sch.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-indigo-600 bg-white dark:bg-slate-800/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-purple-950/60 text-blue-700 dark:text-purple-300 border border-blue-200 dark:border-blue-900 shadow-2xs">
                        {sch.matchInfo?.percentage}% Match
                      </span>
                      <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800 shadow-2xs">
                        {sch.amount}
                      </span>
                    </div>

                    <Link
                      to={`/scholarships/${sch.id}`}
                      className="text-sm font-black text-[#0A192F] dark:text-white hover:text-blue-600 dark:hover:text-indigo-400 block"
                    >
                      {sch.title}
                    </Link>

                    {sch.matchInfo && sch.matchInfo.reasons.length > 0 && (
                      <p className="text-[11px] text-blue-900 dark:text-purple-300 flex items-center gap-1 mt-1 font-medium">
                        <Sparkles className="w-3 h-3 text-blue-600 dark:text-purple-400 flex-shrink-0" />
                        <span>{sch.matchInfo.reasons[0]}</span>
                      </p>
                    )}
                  </div>

                  <Link
                    to={`/scholarships/${sch.id}`}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex-shrink-0 text-center shadow-2xs transition-colors"
                  >
                    View Match
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: 7-Step Preparation Roadmap & Achievements */}
        <div className="space-y-8">
          {/* Preparation Roadmap */}
          {roadmap && (
            <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black text-[#0A192F] dark:text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-blue-600 dark:text-indigo-400" />
                  Preparation Roadmap
                </h2>
                <span className="text-xs font-black text-blue-700 dark:text-indigo-300 bg-white dark:bg-indigo-950/60 border border-slate-200 dark:border-indigo-900 px-2.5 py-0.5 rounded-full shadow-2xs">
                  {roadmap.progress}% Done
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2">
                <div
                  className="bg-blue-600 dark:bg-indigo-500 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${roadmap.progress}%` }}
                />
              </div>

              <div className="space-y-2.5 pt-2">
                {roadmap.steps.map(step => (
                  <div
                    key={step.step}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition-colors ${
                      step.isCompleted
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-200'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      {step.isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 text-[10px] font-bold text-slate-500 dark:text-slate-500 flex items-center justify-center">
                          {step.step}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold flex items-center justify-between text-[#0A192F] dark:text-white">
                        <span>{step.title}</span>
                        {step.badge && (
                          <span className="text-[10px] bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded font-bold text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                            {step.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug font-medium">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Achievement Badges */}
          <div className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <h2 className="text-base font-black text-[#0A192F] dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              Achievements &amp; Badges
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {achievements.map(ach => (
                <div
                  key={ach.id}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    ach.isEarned
                      ? 'bg-white dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 shadow-2xs'
                      : 'bg-white/60 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-60 grayscale'
                  }`}
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex items-center justify-center mx-auto mb-2 font-bold border border-amber-200 dark:border-amber-900 shadow-2xs">
                    {ach.code === 'EXPLORER' && <Compass className="w-5 h-5" />}
                    {ach.code === 'PROFILE_READY' && <CheckCircle2 className="w-5 h-5" />}
                    {ach.code === 'DOCUMENT_READY' && <FolderCheck className="w-5 h-5" />}
                    {ach.code === 'FIRST_APP' && <Send className="w-5 h-5" />}
                    {ach.code === 'GLOBAL_EXPLORER' && <Globe className="w-5 h-5" />}
                    {ach.code === 'WINNER' && <Award className="w-5 h-5" />}
                  </div>
                  <div className="font-bold text-xs text-[#0A192F] dark:text-white leading-tight">
                    {ach.title}
                  </div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 font-medium">
                    {ach.description}
                  </div>
                  {ach.isEarned && (
                    <span className="inline-block mt-2 text-[9px] font-bold text-amber-900 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-200">
                      Unlocked
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )}

      {/* Edit Profile Modal */}
      {showEditProfile && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowEditProfile(false);
          }}
          className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
        >
          <div
            className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200/90 dark:border-slate-800 max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
          >
            <h2 className="text-xl font-black text-[#0A192F] dark:text-white">Edit Academic Profile</h2>
            <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Current CGPA (4.0 Scale)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={profileForm.gpa}
                    onChange={e => setProfileForm({ ...profileForm, gpa: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Degree</label>
                  <select
                    value={profileForm.preferredDegree}
                    onChange={e => setProfileForm({ ...profileForm, preferredDegree: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Bachelors">Bachelor's</option>
                    <option value="Masters">Master's</option>
                    <option value="PhD">Doctorate / PhD</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Academic Field of Study</label>
                <input
                  type="text"
                  value={profileForm.fieldOfStudy}
                  onChange={e => setProfileForm({ ...profileForm, fieldOfStudy: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">IELTS Score (Optional)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={profileForm.ieltsScore}
                    onChange={e => setProfileForm({ ...profileForm, ieltsScore: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">TOEFL Score (Optional)</label>
                  <input
                    type="number"
                    value={profileForm.toeflScore}
                    onChange={e => setProfileForm({ ...profileForm, toeflScore: parseInt(e.target.value) || 0 })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Preferred Destination Countries</label>
                <input
                  type="text"
                  value={profileForm.preferredCountry}
                  onChange={e => setProfileForm({ ...profileForm, preferredCountry: e.target.value })}
                  placeholder="Germany, United States, United Kingdom..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Technical Skills & Research Interests</label>
                <input
                  type="text"
                  value={profileForm.skills}
                  onChange={e => setProfileForm({ ...profileForm, skills: e.target.value })}
                  placeholder="Python, React, AI, Research, Machine Learning..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowEditProfile(false)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold"
                >
                  Save Profile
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
