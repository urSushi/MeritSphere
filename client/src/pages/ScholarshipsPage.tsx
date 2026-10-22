import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.js';
import { Scholarship, Country } from '../types/index.js';
import { DeadlineBadge } from '../components/DeadlineBadge.js';
import {
  Search,
  Filter,
  SlidersHorizontal,
  Bookmark,
  CheckSquare,
  Square,
  Scale,
  Sparkles,
  Building,
  GraduationCap,
  Calendar,
  X,
  ArrowUpDown
} from 'lucide-react';

export const ScholarshipsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCountry, setSelectedCountry] = useState(searchParams.get('country') || 'all');
  const [selectedDegree, setSelectedDegree] = useState(searchParams.get('degreeLevel') || 'all');
  const [selectedFunding, setSelectedFunding] = useState(searchParams.get('fundingType') || 'all');
  const [selectedField, setSelectedField] = useState(searchParams.get('fieldOfStudy') || 'all');
  const [urgentOnly, setUrgentOnly] = useState(searchParams.get('urgentOnly') === 'true');
  const [universityOnly, setUniversityOnly] = useState(
    searchParams.get('universitySpecific') === 'true' || searchParams.get('isUniversitySpecific') === 'true'
  );
  const [sort, setSort] = useState(searchParams.get('sort') || 'deadline');

  // Multi-select for Comparison (up to 4)
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    api.meta.getCountries().then(setCountries).catch(console.error);
    if (user?.role === 'STUDENT') {
      api.student.getSaved().then(saved => {
        const map: Record<string, boolean> = {};
        saved.forEach(s => (map[s.scholarshipId] = true));
        setSavedMap(map);
      }).catch(console.error);
    }
  }, [user]);

  const fetchScholarships = () => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (selectedCountry !== 'all') params.country = selectedCountry;
    if (selectedDegree !== 'all') params.degreeLevel = selectedDegree;
    if (selectedFunding !== 'all') params.fundingType = selectedFunding;
    if (selectedField !== 'all') params.fieldOfStudy = selectedField;
    if (urgentOnly) params.urgentOnly = 'true';
    if (universityOnly) params.isUniversitySpecific = 'true';
    if (sort) params.sort = sort;

    api.scholarships.getAll(params)
      .then(res => setScholarships(res.scholarships))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchScholarships();
  }, [search, selectedCountry, selectedDegree, selectedFunding, selectedField, urgentOnly, universityOnly, sort]);

  const toggleCompare = (id: string) => {
    setCompareIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        if (prev.length >= 4) {
          alert('You can compare a maximum of 4 scholarships at a time.');
          return prev;
        }
        return [...prev, id];
      }
    });
  };

  const handleToggleSave = async (scholarshipId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.student.toggleSave(scholarshipId);
      setSavedMap(prev => ({ ...prev, [scholarshipId]: res.isSaved }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCountry('all');
    setSelectedDegree('all');
    setSelectedFunding('all');
    setSelectedField('all');
    setUrgentOnly(false);
    setUniversityOnly(false);
    setSort('deadline');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Explore Scholarship Opportunities
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, and compare verified international scholarships, fellowships, and academic grants.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {compareIds.length > 0 && (
            <button
              onClick={() => navigate(`/compare?ids=${compareIds.join(',')}`)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-all"
            >
              <Scale className="w-4 h-4" />
              <span>Compare Selected ({compareIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Sidebar Filters & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Filters Sidebar */}
        <aside className="grey-box bg-[#EEF2F6] dark:bg-[#161E2E] p-6 rounded-2xl border border-slate-300 dark:border-slate-800 space-y-6 shadow-sm sticky top-24">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-black text-[#0A192F] dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              Filter Catalog
            </span>
            <button
              onClick={handleClearFilters}
              className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Reset All
            </button>
          </div>

          {/* Direct University Offers Filter */}
          <div>
            <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1.5">Scholarship Category</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUniversityOnly(false)}
                className={`py-2 px-2 rounded-xl text-xs font-black border transition-all text-center cursor-pointer ${
                  !universityOnly
                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                All Schemes
              </button>
              <button
                type="button"
                onClick={() => setUniversityOnly(true)}
                className={`py-2 px-2 rounded-xl text-xs font-black border transition-all text-center cursor-pointer ${
                  universityOnly
                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                University Direct
              </button>
            </div>
          </div>

          {/* Search Field */}
          <div>
            <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1.5">Keyword Search</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="E.g., Chevening, DAAD, MIT..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-semibold shadow-2xs"
              />
            </div>
          </div>

          {/* Country Filter */}
          <div>
            <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1.5">Destination Country</label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-blue-500 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white font-semibold shadow-2xs"
            >
              <option value="all">All Destinations</option>
              {countries.map(c => (
                <option key={c.code} value={c.code}>
                  [{c.code}] {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Degree Level */}
          <div>
            <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1.5">Degree Level</label>
            <select
              value={selectedDegree}
              onChange={(e) => setSelectedDegree(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-blue-500 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white font-semibold shadow-2xs"
            >
              <option value="all">All Degrees</option>
              <option value="Bachelors">Bachelor's</option>
              <option value="Masters">Master's</option>
              <option value="PhD">Doctorate / PhD</option>
            </select>
          </div>

          {/* Funding Type */}
          <div>
            <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1.5">Funding Type</label>
            <select
              value={selectedFunding}
              onChange={(e) => setSelectedFunding(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-blue-500 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white font-semibold shadow-2xs"
            >
              <option value="all">All Funding Types</option>
              <option value="Full">Fully Funded (Tuition + Living)</option>
              <option value="Partial">Partial / Tuition Only</option>
            </select>
          </div>

          {/* Field of Study */}
          <div>
            <label className="text-xs font-bold text-[#0A192F] dark:text-slate-300 block mb-1.5">Academic Field</label>
            <select
              value={selectedField}
              onChange={(e) => setSelectedField(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-blue-500 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white font-semibold shadow-2xs"
            >
              <option value="all">All Fields</option>
              <option value="Computer Science">Computer Science & AI</option>
              <option value="Engineering">Engineering & Technology</option>
              <option value="Physical Sciences">Physical / Natural Sciences</option>
              <option value="Public Policy">Public Policy & Governance</option>
            </select>
          </div>

          {/* Urgent Deadlines Toggle */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={urgentOnly}
                onChange={(e) => setUrgentOnly(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 dark:bg-slate-800"
              />
              <span className="text-xs font-bold text-rose-700 dark:text-rose-400">
                Urgent Deadlines Only (≤ 7 days)
              </span>
            </label>
          </div>
        </aside>

        {/* Scholarships Content Area */}
        <div className="lg:col-span-3 space-y-4">
          {/* Top Control Bar: Total Count and Sort */}
          <div className="flex items-center justify-between grey-box bg-[#EEF2F6] dark:bg-[#161E2E] px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-800 text-xs shadow-xs">
            <span className="text-slate-800 dark:text-slate-200 font-bold">
              Showing <strong className="text-[#0A192F] dark:text-white font-black">{scholarships.length}</strong> opportunities
            </span>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-slate-700 dark:text-slate-300 font-bold">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="border-none bg-transparent font-bold text-[#0A192F] dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="deadline" className="dark:bg-[#161E2E]">Earliest Deadline</option>
                <option value="gpa" className="dark:bg-[#161E2E]">Minimum CGPA (Low to High)</option>
                <option value="recent" className="dark:bg-[#161E2E]">Recently Added</option>
              </select>
            </div>
          </div>

          {/* Scholarship List Grid */}
          {loading && scholarships.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#161E2E] rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="inline-block w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">Loading scholarships catalog...</p>
            </div>
          ) : scholarships.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-[#161E2E] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
              <GraduationCap className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">No matching scholarships found</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Try widening your search terms or resetting one of the filters on the left panel.
              </p>
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold hover:bg-slate-200"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {scholarships.map(sch => {
                const isSelectedForCompare = compareIds.includes(sch.id);
                const isBookmarked = savedMap[sch.id] || false;

                return (
                  <div
                    key={sch.id}
                    className="grey-box bg-[#EEF2F6] dark:bg-[#161E2E] p-6 rounded-2xl border border-slate-300 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700 shadow-xs hover:shadow-sm transition-all relative flex flex-col md:flex-row md:items-center justify-between gap-6 floating-card"
                  >
                    <div className="space-y-3 flex-1">
                      {/* Top Badges */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white dark:bg-slate-800 text-[#0A192F] dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-2xs">
                          {sch.degreeLevel} • {sch.fundingType}
                        </span>

                        <DeadlineBadge deadlineInfo={sch.deadlineInfo} />

                        {sch.isUniversitySpecific && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 shadow-2xs">
                            Direct University Offer
                          </span>
                        )}

                        {sch.matchInfo && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center gap-1 shadow-2xs">
                            <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                            {sch.matchInfo.percentage}% Match
                          </span>
                        )}
                      </div>

                      {/* Title & Organization */}
                      <div>
                        <Link
                          to={`/scholarships/${sch.id}`}
                          className="text-lg font-black text-[#0A192F] dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          {sch.title}
                        </Link>
                        <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1 flex items-center gap-2">
                          <Building className="w-3.5 h-3.5 text-slate-500" />
                          <span>{sch.university?.name || sch.provider?.organizationName}</span>
                          <span>•</span>
                          <span>{sch.university?.country?.name || 'International'}</span>
                        </div>
                      </div>

                      {/* Criteria snapshot */}
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-slate-700 dark:text-slate-300 pt-1 font-semibold">
                        <div>
                          Award: <strong className="text-emerald-600 dark:text-emerald-400 font-black">{sch.amount}</strong>
                        </div>
                        <div>
                          Min GPA: <strong className="text-[#0A192F] dark:text-slate-100 font-black">{sch.minGpa.toFixed(2)}</strong>
                        </div>
                        <div>
                          Field: <span className="text-[#0A192F] dark:text-slate-200 font-bold">{sch.fieldOfStudy}</span>
                        </div>
                      </div>

                      {/* Match reason highlight */}
                      {sch.matchInfo && sch.matchInfo.reasons.length > 0 && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-blue-800 dark:text-blue-300 bg-white dark:bg-blue-950/40 px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-900/60 font-semibold shadow-2xs">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                          <span><strong>Why matched:</strong> {sch.matchInfo.reasons[0]}</span>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-slate-800">
                      {/* Compare Checkbox */}
                      <button
                        onClick={() => toggleCompare(sch.id)}
                        className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-lg border transition-colors ${
                          isSelectedForCompare
                            ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                            : 'bg-white dark:bg-slate-800 text-[#0A192F] dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-2xs'
                        }`}
                      >
                        {isSelectedForCompare ? (
                          <CheckSquare className="w-3.5 h-3.5" />
                        ) : (
                          <Square className="w-3.5 h-3.5" />
                        )}
                        <span>{isSelectedForCompare ? 'Selected' : 'Compare'}</span>
                      </button>

                      {/* Details & Bookmark */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleSave(sch.id)}
                          className={`p-2 rounded-xl border transition-colors shadow-2xs ${
                            isBookmarked
                              ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                              : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-500 border-slate-200 dark:border-slate-700 hover:text-rose-600'
                          }`}
                          title={isBookmarked ? 'Saved to Bookmarks' : 'Save to Bookmarks'}
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-rose-600' : ''}`} />
                        </button>

                        <Link
                          to={`/scholarships/${sch.id}`}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-colors"
                        >
                          Check Eligibility
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Floating Compare Toolbar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-20 sm:bottom-6 inset-x-4 max-w-lg mx-auto bg-[#F8FAFC]/95 dark:bg-[#161E2E]/95 backdrop-blur-xl text-[#0A192F] dark:text-white p-3.5 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 z-50 flex items-center justify-between animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-2 pl-2">
            <Scale className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-xs font-black text-[#0A192F] dark:text-white">
              {compareIds.length} scholarship{compareIds.length > 1 ? 's' : ''} selected
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCompareIds([])}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white px-2 py-1 transition-colors"
            >
              Clear
            </button>
            <button
              onClick={() => navigate(`/compare?ids=${compareIds.join(',')}`)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              Compare Side-by-Side →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
