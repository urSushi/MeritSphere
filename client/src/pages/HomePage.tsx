import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/index.js';
import { Scholarship, SuccessStory, Review } from '../types/index.js';
import { DeadlineBadge } from '../components/DeadlineBadge.js';
import { ReviewModal } from '../components/ReviewModal.js';
import { UniversityScholarshipsSection } from '../components/UniversityScholarshipsSection.js';
import {
  Search,
  Sparkles,
  ShieldCheck,
  CheckCircle,
  Clock,
  ArrowRight,
  GraduationCap,
  Award,
  Globe2,
  FileCheck,
  TrendingUp,
  Building,
  Quote,
  Star
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [featuredScholarships, setFeaturedScholarships] = useState<Scholarship[]>([]);
  const [successStories, setSuccessStories] = useState<SuccessStory[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    Promise.all([
      api.scholarships.getAll({ limit: '3' }),
      api.meta.getStories(),
      api.meta.getReviews()
    ])
      .then(([schRes, stories, revs]) => {
        setFeaturedScholarships(schRes.scholarships.slice(0, 3));
        setSuccessStories(stories || []);
        const sortedRevs = (revs || []).sort((a: any, b: any) => {
          if (b.rating !== a.rating) return b.rating - a.rating;
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        });
        setReviews(sortedRevs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/scholarships?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/scholarships');
    }
  };

  return (
    <div className="space-y-16 pb-16 transition-colors duration-300">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.06),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.08),transparent_70%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-blue-300 text-xs font-bold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Next-Gen Scholarship Management System</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0A192F] dark:text-[#F8FAFC] tracking-tight leading-tight">
              Empowering Students with <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 dark:from-blue-400 dark:via-indigo-300 dark:to-blue-200 bg-clip-text text-transparent">Smart Matching</span> &amp; Verified Deadlines
            </h1>

            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              Discover fully funded global scholarships, verify your eligibility criteria in real-time, prepare documents with an application readiness checklist, and track every milestone under one roof.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto relative pt-4">
              <div className="relative flex items-center shadow-sm rounded-2xl bg-[#F8FAFC] dark:bg-[#161E2E] border border-slate-300 dark:border-slate-700 p-2">
                <Search className="w-5 h-5 text-slate-500 dark:text-slate-400 ml-3 flex-shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by degree, field of study, country, or university..."
                  className="w-full px-4 py-3 text-sm text-[#0A192F] dark:text-white bg-transparent focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 font-semibold"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-2xs transition-all flex items-center gap-2 flex-shrink-0"
                >
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Tags */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs">
                <span className="text-[#0A192F] dark:text-slate-400 font-bold">Popular:</span>
                <Link
                  to="/scholarships?fundingType=Full"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[#0A192F] dark:text-slate-200 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-2xs font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Fully Funded</span>
                </Link>
                <Link
                  to="/scholarships?country=DE"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[#0A192F] dark:text-slate-200 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-2xs font-semibold"
                >
                  <span className="font-mono text-[10px] bg-white dark:bg-slate-700 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-300 font-bold">DE</span>
                  <span>Germany (DAAD)</span>
                </Link>
                <Link
                  to="/scholarships?country=UK"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[#0A192F] dark:text-slate-200 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-2xs font-semibold"
                >
                  <span className="font-mono text-[10px] bg-white dark:bg-slate-700 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-300 font-bold">UK</span>
                  <span>UK (Chevening)</span>
                </Link>
                <Link
                  to="/scholarships?degreeLevel=Masters"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[#0A192F] dark:text-slate-200 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-2xs font-semibold"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-blue-500" />
                  <span>Master's Programs</span>
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Key Metrics / Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-6 sm:p-8 rounded-3xl border border-slate-300 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="metric-icon-box w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 shadow-xs">
              <Globe2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="metric-number text-2xl font-black text-[#0A192F] dark:text-white">160+</h3>
              <div className="metric-label text-xs font-bold text-slate-800 dark:text-slate-200">Eligible Countries</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="metric-icon-box w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="metric-number text-2xl font-black text-[#0A192F] dark:text-white">100%</h3>
              <div className="metric-label text-xs font-bold text-slate-800 dark:text-slate-200">Verified Providers</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="metric-icon-box w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 shadow-xs">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="metric-number text-2xl font-black text-[#0A192F] dark:text-white">Vault &amp; Reuse</h3>
              <div className="metric-label text-xs font-bold text-slate-800 dark:text-slate-200">Academic Credentials</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="metric-icon-box w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0 shadow-xs">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h3 className="metric-number text-2xl font-black text-[#0A192F] dark:text-white">9-Stage</h3>
              <div className="metric-label text-xs font-bold text-slate-800 dark:text-slate-200">Application Tracker</div>
            </div>
          </div>
        </div>
      </section>

      {/* Structured 4-Step Student Workflow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-[#0A192F] dark:text-[#F8FAFC]">
            How MeritSphere Transforms Your Journey
          </h2>
          <p className="text-slate-800 dark:text-slate-200 text-sm mt-2 font-medium">
            A methodical software engineering workflow replacing chaotic spreadsheets with an end-to-end guidance pipeline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-6 rounded-2xl border border-slate-300 dark:border-slate-700 relative group hover:border-blue-500 dark:hover:border-blue-400 transition-all shadow-sm floating-card">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black text-sm mb-4 shadow-xs">
              1
            </div>
            <h3 className="font-extrabold text-[#0A192F] dark:text-white text-base mb-2">Academic Profiling</h3>
            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              Record your CGPA, field of study, IELTS/TOEFL scores, and target destinations to calibrate recommendations.
            </p>
          </div>

          <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-6 rounded-2xl border border-slate-300 dark:border-slate-700 relative group hover:border-blue-500 dark:hover:border-blue-400 transition-all shadow-sm floating-card">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-sm mb-4 shadow-xs">
              2
            </div>
            <h3 className="font-extrabold text-[#0A192F] dark:text-white text-base mb-2">Eligibility Engine</h3>
            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              Instant automated verification highlights matched prerequisites and missing items before you invest application effort.
            </p>
          </div>

          <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-6 rounded-2xl border border-slate-300 dark:border-slate-700 relative group hover:border-blue-500 dark:hover:border-blue-400 transition-all shadow-sm floating-card">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-sm mb-4 shadow-xs">
              3
            </div>
            <h3 className="font-extrabold text-[#0A192F] dark:text-white text-base mb-2">Document Vault</h3>
            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              Securely store transcripts, CVs, SOPs, and test certificates. Attach them across multiple scholarships in one click.
            </p>
          </div>

          <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-6 rounded-2xl border border-slate-300 dark:border-slate-700 relative group hover:border-blue-500 dark:hover:border-blue-400 transition-all shadow-sm floating-card">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-sm mb-4 shadow-xs">
              4
            </div>
            <h3 className="font-extrabold text-[#0A192F] dark:text-white text-base mb-2">Readiness &amp; Tracking</h3>
            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              Track your readiness meter from 0% to 100%, monitor urgent countdowns, and progress from Applied to Selected!
            </p>
          </div>
        </div>
      </section>

      {/* Featured Scholarships */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-[#0A192F] dark:text-[#F8FAFC]">Featured Opportunities</h2>
            <p className="text-sm text-slate-800 dark:text-slate-300 mt-1 font-medium">Top verified scholarships currently accepting international applications.</p>
          </div>
          <Link
            to="/scholarships"
            className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5 transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredScholarships.map((sch) => (
            <div
              key={sch.id}
              className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] rounded-2xl border border-slate-300 dark:border-slate-700 p-6 flex flex-col justify-between hover:shadow-md hover:border-slate-400 dark:hover:border-slate-600 transition-all group floating-card"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white border border-slate-300 dark:border-slate-700 shadow-xs">
                    {sch.degreeLevel} • {sch.fundingType}
                  </span>
                  <DeadlineBadge deadlineInfo={sch.deadlineInfo} />
                </div>

                <h3 className="text-base font-black text-[#0A192F] dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                  {sch.title}
                </h3>

                <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-2 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span className="truncate">{sch.university?.name || sch.provider?.organizationName}</span>
                </div>

                <div className="award-package-box mt-3 p-3 rounded-xl bg-[#0A192F] dark:bg-[#080E1A] border border-slate-700/80 shadow-xs">
                  <div className="award-package-label text-[10px] font-bold text-white uppercase tracking-wider">Award Package</div>
                  <div className="award-package-amount text-sm font-black text-emerald-400 mt-0.5">{sch.amount}</div>
                </div>

                <p className="text-xs text-slate-800 dark:text-slate-200 mt-3 line-clamp-2 font-medium leading-relaxed">
                  {sch.description}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-slate-300 dark:border-slate-700 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Min GPA: <strong className="text-[#0A192F] dark:text-white font-black">{sch.minGpa.toFixed(2)}</strong>
                </span>
                <Link
                  to={`/scholarships/${sch.id}`}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition-colors shadow-xs"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dedicated University Scholarship Offers Section */}
      <UniversityScholarshipsSection />

      {/* Featured Success Stories & Community Reviews */}
      {(successStories.length > 0 || reviews.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2">
                <Award className="w-4 h-4 text-amber-500" />
                Verified Reviews &amp; Success Stories
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0A192F] dark:text-[#F8FAFC]">
                Hear from MeritSphere Scholars
              </h2>
              <p className="text-xs text-slate-800 dark:text-slate-200 mt-1 font-medium">
                Real experiences from students, applicants, and fellows worldwide.
              </p>
            </div>

            {/* Drop a Review Action Button */}
            <button
              onClick={() => setShowReviewModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow-md transition-all flex-shrink-0 cursor-pointer"
            >
              <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span>Drop a Review</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* User Submitted Community Reviews */}
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-6 sm:p-7 rounded-3xl border border-slate-300 dark:border-slate-700 shadow-sm relative floating-card flex flex-col justify-between"
              >
                <div>
                  {/* Star Rating */}
                  <div className="flex items-center gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    ))}
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 ml-1">
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed mb-6 italic font-medium">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-4 border-t border-slate-300 dark:border-slate-700">
                  <div>
                    <div className="reviewer-name font-bold text-black dark:text-white">{rev.name}</div>
                    <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      {rev.affiliation || 'Global Scholar'}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 font-bold rounded-lg border border-slate-300 dark:border-slate-700 text-[10px] shadow-xs">
                    {rev.role}
                  </span>
                </div>
              </div>
            ))}

            {/* Curated Scholar Testimonies */}
            {successStories.map((story) => (
              <div
                key={story.id}
                className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] p-6 sm:p-7 rounded-3xl border border-slate-300 dark:border-slate-700 shadow-sm relative floating-card flex flex-col justify-between"
              >
                <Quote className="w-8 h-8 text-slate-400/40 dark:text-slate-600 absolute top-6 right-6" />
                <div>
                  <div className="flex items-center gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    ))}
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 ml-1">5.0</span>
                  </div>
                  <h3 className="text-sm font-black text-[#0A192F] dark:text-white mb-2">"{story.title}"</h3>
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed mb-6 italic font-medium">
                    "{story.story}"
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-4 border-t border-slate-300 dark:border-slate-700">
                  <div>
                    <div className="reviewer-name font-bold text-black dark:text-white">{story.student?.name || 'Alum Scholar'}</div>
                    <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Class of {story.winnerYear} • {story.destinationCountry}</div>
                  </div>
                  <span className="px-2.5 py-1 bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 font-bold rounded-lg border border-emerald-300 dark:border-emerald-700 text-[11px] shadow-xs">
                    Winner
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Review Modal on HomePage */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        onSuccess={loadData}
      />

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-sm border border-slate-300 dark:border-slate-700">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h2 className="text-2xl sm:text-3xl font-black text-[#0A192F] dark:text-white">
              Ready to Begin Your Scholarship Journey?
            </h2>
            <p className="text-sm text-slate-800 dark:text-slate-200 font-medium max-w-xl mx-auto leading-relaxed">
              Create your profile in 2 minutes, get personalized compatibility ratings, and check your application readiness score instantly.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/register"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-xs transition-colors"
              >
                Create Student Account
              </Link>
              <Link
                to="/scholarships"
                className="px-6 py-2.5 bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 border border-slate-300 dark:border-slate-600 text-[#0A192F] dark:text-white rounded-xl font-bold text-sm shadow-xs transition-colors"
              >
                Explore Without Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
