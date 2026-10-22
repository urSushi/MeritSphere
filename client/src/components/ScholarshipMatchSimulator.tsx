import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/index.js';
import { SimulationResult, UnlockedScholarship, StudentProfile } from '../types/index.js';
import { DeadlineBadge } from './DeadlineBadge.js';
import {
  Sliders,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Unlock,
  RefreshCw,
  Target,
  Award,
  BookOpen,
  Bookmark,
  ExternalLink,
  ChevronDown,
  Layers,
  HelpCircle,
  Save
} from 'lucide-react';

interface Props {
  profile?: StudentProfile | null;
  onGoalSaved?: () => void;
}

export const ScholarshipMatchSimulator: React.FC<Props> = ({ profile, onGoalSaved }) => {
  const [loading, setLoading] = useState(false);
  const [savingGoals, setSavingGoals] = useState(false);
  const [goalSaveMessage, setGoalSaveMessage] = useState<string | null>(null);

  // Mode: 'FROM_PROFILE' or 'CUSTOM_BASELINE'
  const [customBaseline, setCustomBaseline] = useState(false);

  // Baseline values
  const [baseGpa, setBaseGpa] = useState<number>(profile?.gpa || 3.5);
  const [baseIelts, setBaseIelts] = useState<number>(profile?.ieltsScore || 6.5);
  const [baseToefl, setBaseToefl] = useState<number>(profile?.toeflScore || 90);
  const [baseGre, setBaseGre] = useState<number>(profile?.greScore || 310);
  const [baseDegree, setBaseDegree] = useState<string>(profile?.preferredDegree || 'Masters');
  const [baseField, setBaseField] = useState<string>(profile?.fieldOfStudy || 'Computer Science');

  // Simulated target values
  const [simGpa, setSimGpa] = useState<number>((profile?.gpa ? Math.min(4.0, profile.gpa + 0.2) : 3.7));
  const [simIelts, setSimIelts] = useState<number>((profile?.ieltsScore ? Math.min(9.0, profile.ieltsScore + 0.5) : 7.0));
  const [simToefl, setSimToefl] = useState<number>((profile?.toeflScore ? Math.min(120, profile.toeflScore + 10) : 100));
  const [simGre, setSimGre] = useState<number>((profile?.greScore ? Math.min(340, profile.greScore + 10) : 320));
  const [simDegree, setSimDegree] = useState<string>(profile?.preferredDegree || 'Masters');
  const [simField, setSimField] = useState<string>(profile?.fieldOfStudy || 'Computer Science');

  const [activeFilter, setActiveFilter] = useState<'ALL' | 'UNLOCKED' | 'IMPROVED'>('ALL');
  const [simulationData, setSimulationData] = useState<SimulationResult | null>(null);

  const debounceTimerRef = useRef<any>(null);

  const runSimulation = () => {
    setLoading(true);
    const payload = {
      currentGpa: customBaseline ? baseGpa : (profile?.gpa || 3.5),
      currentIeltsScore: customBaseline ? baseIelts : (profile?.ieltsScore || 6.5),
      currentToeflScore: customBaseline ? baseToefl : (profile?.toeflScore || 90),
      currentGreScore: customBaseline ? baseGre : (profile?.greScore || 310),
      currentPreferredDegree: customBaseline ? baseDegree : (profile?.preferredDegree || 'Masters'),
      currentFieldOfStudy: customBaseline ? baseField : (profile?.fieldOfStudy || 'Computer Science'),
      gpa: simGpa,
      ieltsScore: simIelts,
      toeflScore: simToefl,
      greScore: simGre,
      preferredDegree: simDegree,
      fieldOfStudy: simField
    };

    api.student.simulateMatch(payload)
      .then(res => {
        setSimulationData(res);
      })
      .catch(err => {
        console.error('Simulation error:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Re-run simulation when inputs change (debounced 250ms)
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      runSimulation();
    }, 250);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [simGpa, simIelts, simToefl, simGre, simDegree, simField, customBaseline, baseGpa, baseIelts, baseToefl, baseGre, baseDegree, baseField]);

  const handleResetToProfile = () => {
    setCustomBaseline(false);
    const pGpa = profile?.gpa || 3.5;
    const pIelts = profile?.ieltsScore || 6.5;
    const pToefl = profile?.toeflScore || 90;
    const pGre = profile?.greScore || 310;
    const pDeg = profile?.preferredDegree || 'Masters';
    const pField = profile?.fieldOfStudy || 'Computer Science';

    setBaseGpa(pGpa);
    setBaseIelts(pIelts);
    setBaseToefl(pToefl);
    setBaseGre(pGre);
    setBaseDegree(pDeg);
    setBaseField(pField);

    setSimGpa(Math.min(4.0, pGpa + 0.2));
    setSimIelts(Math.min(9.0, pIelts + 0.5));
    setSimToefl(Math.min(120, pToefl + 10));
    setSimGre(Math.min(340, pGre + 10));
    setSimDegree(pDeg);
    setSimField(pField);
  };

  const handleSaveGoals = async () => {
    setSavingGoals(true);
    setGoalSaveMessage(null);
    try {
      await api.student.saveGoals({
        targetGpa: simGpa,
        targetIelts: simIelts,
        targetToefl: simToefl,
        targetGre: simGre
      });
      setGoalSaveMessage('Target goals successfully stored in your profile.');
      if (onGoalSaved) onGoalSaved();
      setTimeout(() => setGoalSaveMessage(null), 4000);
    } catch (err: any) {
      setGoalSaveMessage(err.message || 'Failed to persist goals.');
    } finally {
      setSavingGoals(false);
    }
  };

  const filteredOpportunities = (simulationData?.unlockedOpportunities || []).filter(item => {
    if (activeFilter === 'UNLOCKED') return item.isNewlyEligible;
    if (activeFilter === 'IMPROVED') return item.scoreDelta > 0 && !item.isNewlyEligible;
    return true;
  });

  return (
    <div className="bg-[#EEF2F6] dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-300 dark:border-slate-700">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold">
            <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Interactive Scenario Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#0A192F] dark:text-white">
            Scholarship Match Simulator
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium max-w-2xl">
            Simulate credential enhancements like raising your CGPA or improving your standardized language test scores to discover unlocked opportunities and eliminate bottleneck prerequisites.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
          <button
            type="button"
            onClick={handleResetToProfile}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#0A192F] dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Reset Sliders</span>
          </button>

          <button
            type="button"
            onClick={handleSaveGoals}
            disabled={savingGoals}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingGoals ? 'Saving Goals...' : 'Save as My Goals'}</span>
          </button>
        </div>
      </div>

      {goalSaveMessage && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span>{goalSaveMessage}</span>
        </div>
      )}

      {/* Control Panel Grid: Baseline vs Simulation Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Target Sliders */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 space-y-5 shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-black text-[#0A192F] dark:text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Simulated Target Credentials</span>
            </h3>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Drag sliders to project returns
            </span>
          </div>

          {/* Slider 1: CGPA */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sim-gpa" className="font-bold text-[#0A192F] dark:text-slate-200">
                Target CGPA (Scale 4.00)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                  Baseline: {(customBaseline ? baseGpa : (profile?.gpa || 3.5)).toFixed(2)}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-black text-xs">
                  {simGpa.toFixed(2)}
                </span>
              </div>
            </div>
            <input
              id="sim-gpa"
              type="range"
              min="2.00"
              max="4.00"
              step="0.05"
              value={simGpa}
              onChange={e => setSimGpa(parseFloat(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-medium">
              <span>2.00</span>
              <span>2.50</span>
              <span>3.00</span>
              <span>3.50</span>
              <span>4.00</span>
            </div>
          </div>

          {/* Slider 2: IELTS Score */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sim-ielts" className="font-bold text-[#0A192F] dark:text-slate-200">
                Target IELTS Overall Band
              </label>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                  Baseline: {customBaseline ? baseIelts : (profile?.ieltsScore || 6.5)}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-black text-xs">
                  {simIelts.toFixed(1)}
                </span>
              </div>
            </div>
            <input
              id="sim-ielts"
              type="range"
              min="4.0"
              max="9.0"
              step="0.5"
              value={simIelts}
              onChange={e => setSimIelts(parseFloat(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-medium">
              <span>4.0</span>
              <span>5.5</span>
              <span>6.5</span>
              <span>7.5</span>
              <span>9.0</span>
            </div>
          </div>

          {/* Slider 3: TOEFL Score */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sim-toefl" className="font-bold text-[#0A192F] dark:text-slate-200">
                Target TOEFL iBT
              </label>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                  Baseline: {customBaseline ? baseToefl : (profile?.toeflScore || 90)}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-black text-xs">
                  {simToefl}
                </span>
              </div>
            </div>
            <input
              id="sim-toefl"
              type="range"
              min="50"
              max="120"
              step="1"
              value={simToefl}
              onChange={e => setSimToefl(parseInt(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-medium">
              <span>50</span>
              <span>75</span>
              <span>90</span>
              <span>105</span>
              <span>120</span>
            </div>
          </div>

          {/* Two Columns: Degree and Academic Field */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#0A192F] dark:text-slate-200">
                Target Degree
              </label>
              <select
                value={simDegree}
                onChange={e => setSimDegree(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="Masters">Masters Degree</option>
                <option value="Bachelors">Bachelors Degree</option>
                <option value="PhD">Doctoral / PhD</option>
                <option value="All">All Levels</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#0A192F] dark:text-slate-200">
                Academic Discipline
              </label>
              <input
                type="text"
                value={simField}
                onChange={e => setSimField(e.target.value)}
                placeholder="e.g. Computer Science, Public Policy"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Optional Baseline Customization Toggle */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setCustomBaseline(!customBaseline)}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{customBaseline ? 'Hide custom baseline credentials' : 'Set custom starting credentials (what-if comparison)'}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${customBaseline ? 'rotate-180' : ''}`} />
            </button>

            {customBaseline && (
              <div className="mt-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-3">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Custom Starting Credentials (Baseline Comparison Point)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Start CGPA</span>
                    <input
                      type="number"
                      step="0.05"
                      min="2.0"
                      max="4.0"
                      value={baseGpa}
                      onChange={e => setBaseGpa(parseFloat(e.target.value) || 2.0)}
                      className="w-full p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-[#0A192F] dark:text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Start IELTS</span>
                    <input
                      type="number"
                      step="0.5"
                      min="4.0"
                      max="9.0"
                      value={baseIelts}
                      onChange={e => setBaseIelts(parseFloat(e.target.value) || 4.0)}
                      className="w-full p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-[#0A192F] dark:text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Start TOEFL</span>
                    <input
                      type="number"
                      step="1"
                      min="40"
                      max="120"
                      value={baseToefl}
                      onChange={e => setBaseToefl(parseInt(e.target.value) || 40)}
                      className="w-full p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-[#0A192F] dark:text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Start GRE</span>
                    <input
                      type="number"
                      step="1"
                      min="260"
                      max="340"
                      value={baseGre}
                      onChange={e => setBaseGre(parseInt(e.target.value) || 260)}
                      className="w-full p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-[#0A192F] dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Dynamic Impact Summary */}
        <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
          {/* Key Insight Card */}
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Simulation Projection
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                Instant Recalculation
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-950 dark:text-blue-200 font-semibold leading-relaxed">
              {simulationData?.summary.keyTakeaway || 'Adjust your target credentials to see real-time match impacts.'}
            </div>

            {/* Metric counters */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Newly Unlocked</div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                  +{simulationData?.summary.newlyEligibleCount || 0}
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">Eligible opportunities</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Score Boost</div>
                <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-0.5">
                  {simulationData?.summary.averageScoreDelta ? `+${simulationData.summary.averageScoreDelta}%` : '0%'}
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">
                  Across {simulationData?.summary.scoreImprovedCount || 0} programs
                </div>
              </div>
            </div>

            {/* Score Comparison Dial */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-semibold">Average Match Score</span>
              <div className="flex items-center gap-2 font-black">
                <span className="text-slate-500 dark:text-slate-400">
                  {simulationData?.baseline.averageScore || 0}%
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-blue-600 dark:text-blue-400">
                  {simulationData?.simulated.averageScore || 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Top Bottlenecks Identified in Catalog */}
          {simulationData?.topBottlenecks && simulationData.topBottlenecks.length > 0 && (
            <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 shadow-2xs space-y-2.5">
              <div className="text-xs font-black text-[#0A192F] dark:text-white flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                <span>Identified Bottleneck Requirements</span>
              </div>
              <div className="space-y-1.5">
                {simulationData.topBottlenecks.slice(0, 3).map((b, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-[11px]"
                  >
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {b.criterion}
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-bold text-[10px]">
                      {b.count} scholarships
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Unlocked Opportunities Section */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-black text-[#0A192F] dark:text-white flex items-center gap-2">
              <Unlock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Projected Opportunities &amp; Criteria Breakdown</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300">
              {filteredOpportunities.length} opportunities
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-1 rounded-xl text-xs font-bold self-start">
            <button
              type="button"
              onClick={() => setActiveFilter('ALL')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                activeFilter === 'ALL'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Unlocked ({simulationData?.unlockedOpportunities?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('UNLOCKED')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                activeFilter === 'UNLOCKED'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Newly Eligible ({simulationData?.summary.newlyEligibleCount || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('IMPROVED')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                activeFilter === 'IMPROVED'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Score Boosted ({simulationData?.summary.scoreImprovedCount || 0})
            </button>
          </div>
        </div>

        {filteredOpportunities.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
            <HelpCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium max-w-md mx-auto">
              No scholarships matched the filter criteria for this scenario. Try advancing the CGPA or IELTS sliders further to unlock higher-tier programs.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOpportunities.map(item => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 rounded-2xl p-5 shadow-2xs transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                        item.isNewlyEligible
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      }`}>
                        {item.isNewlyEligible ? 'Newly Fully Eligible' : 'Enhanced Compatibility'}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                        {item.amount}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-black">
                      <span className="text-slate-500 dark:text-slate-400">{item.baselineScore}%</span>
                      <ArrowRight className="w-3 h-3 text-blue-600" />
                      <span className="text-blue-600 dark:text-blue-400">{item.simulatedScore}%</span>
                      <span className="text-emerald-600 dark:text-emerald-400 text-[11px]">
                        (+{item.scoreDelta}%)
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/scholarships/${item.id}`}
                    className="text-sm font-black text-[#0A192F] dark:text-white hover:text-blue-600 dark:hover:text-blue-400 block transition-colors leading-snug"
                  >
                    {item.title}
                  </Link>

                  <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                    {item.university?.name || item.provider?.organizationName}
                    {item.university?.city ? ` - ${item.university.city}` : ''}
                  </div>

                  {/* Unlocked requirements callout */}
                  <div className="space-y-1 pt-1">
                    {item.unlockedRequirements.map((req, rIdx) => (
                      <div
                        key={rIdx}
                        className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/40 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800 flex items-start gap-1.5 font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </div>
                    ))}

                    {/* Remaining criteria if not fully eligible */}
                    {item.remainingBottlenecks && item.remainingBottlenecks.length > 0 && (
                      <div className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/40 p-2 rounded-lg border border-amber-200 dark:border-amber-800 flex items-start gap-1.5 font-medium">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                        <span>Remaining: {item.remainingBottlenecks[0]}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <DeadlineBadge deadlineInfo={item.deadlineInfo} />
                  <Link
                    to={`/scholarships/${item.id}`}
                    className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-blue-700 dark:text-blue-300 text-xs font-bold transition-colors flex items-center gap-1"
                  >
                    <span>View Scholarship</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
