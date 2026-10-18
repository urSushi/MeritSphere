import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../api/index.js';
import { Scholarship } from '../types/index.js';
import { DeadlineBadge } from '../components/DeadlineBadge.js';
import {
  Scale,
  Building,
  GraduationCap,
  Globe,
  Award,
  Calendar,
  FileText,
  X,
  ExternalLink,
  Plus
} from 'lucide-react';

export const ComparePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [allScholarships, setAllScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);

  const idsParam = searchParams.get('ids');

  useEffect(() => {
    // Fetch all for dropdown selection
    api.scholarships.getAll()
      .then(res => setAllScholarships(res.scholarships))
      .catch(console.error);

    const ids = idsParam ? idsParam.split(',').filter(Boolean) : [];
    if (ids.length > 0) {
      setLoading(true);
      api.scholarships.compare(ids)
        .then(res => setScholarships(res.items))
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      // Pick first 3 default scholarships for immediate demo comparison
      api.scholarships.getAll({ limit: '3' })
        .then(res => {
          const firstThree = res.scholarships.slice(0, 3);
          setScholarships(firstThree);
          setSearchParams({ ids: firstThree.map(s => s.id).join(',') });
        })
        .finally(() => setLoading(false));
    }
  }, [idsParam]);

  const removeScholarship = (id: string) => {
    const updated = scholarships.filter(s => s.id !== id);
    setScholarships(updated);
    setSearchParams({ ids: updated.map(s => s.id).join(',') });
  };

  const addScholarship = (id: string) => {
    if (scholarships.length >= 4) {
      alert('You can compare a maximum of 4 scholarships simultaneously.');
      return;
    }
    const target = allScholarships.find(s => s.id === id);
    if (target && !scholarships.some(s => s.id === id)) {
      const updated = [...scholarships, target];
      setScholarships(updated);
      setSearchParams({ ids: updated.map(s => s.id).join(',') });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Scale className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            Scholarship Comparison Matrix
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Compare funding packages, eligibility cut-offs, deadlines, and requirements side-by-side.
          </p>
        </div>

        {/* Add more dropdown */}
        {scholarships.length < 4 && (
          <div className="flex items-center gap-2">
            <select
              onChange={(e) => {
                if (e.target.value) addScholarship(e.target.value);
                e.target.value = '';
              }}
              className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="">+ Add scholarship to compare...</option>
              {allScholarships
                .filter(s => !scholarships.some(curr => curr.id === s.id))
                .map(s => (
                  <option key={s.id} value={s.id} className="dark:bg-slate-800">
                    {s.title} ({s.degreeLevel})
                  </option>
                ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="inline-block w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Loading comparison matrix...</p>
        </div>
      ) : scholarships.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <Scale className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No scholarships selected</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Select scholarships from the catalog to compare their funding and requirements.
          </p>
          <Link
            to="/scholarships"
            className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
          >
            Browse Scholarships
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm bg-[#F8FAFC] dark:bg-slate-900">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-800/60">
                <th className="p-4 w-48 text-xs font-black text-[#0A192F] dark:text-slate-400 uppercase tracking-wider">
                  Criterion
                </th>
                {scholarships.map(s => (
                  <th key={s.id} className="p-4 min-w-[220px] align-top relative">
                    <button
                      onClick={() => removeScholarship(s.id)}
                      className="absolute top-3 right-3 p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Remove from comparison"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="pr-6">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-indigo-950/80 text-blue-800 dark:text-indigo-300">
                        {s.degreeLevel}
                      </span>
                      <h3 className="font-black text-[#0A192F] dark:text-white text-sm mt-1.5 leading-snug">
                        {s.title}
                      </h3>
                      <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mt-0.5">
                        {s.university?.name || s.provider?.organizationName}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs text-slate-700 dark:text-slate-300">
              {/* Country & Destination */}
              <tr>
                <td className="p-4 font-black text-[#0A192F] dark:text-white bg-white/60 dark:bg-slate-800/40">Country</td>
                {scholarships.map(s => (
                  <td key={s.id} className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                    <span className="font-mono text-[10px] bg-white dark:bg-purple-900/40 border border-slate-200 dark:border-purple-800 px-1.5 py-0.5 rounded text-slate-800 dark:text-purple-300 font-bold mr-1.5 shadow-2xs">
                      {s.university?.country?.code || 'INTL'}
                    </span>
                    {s.university?.country?.name || 'International'}
                  </td>
                ))}
              </tr>

              {/* Award Package */}
              <tr>
                <td className="p-4 font-black text-[#0A192F] dark:text-white bg-white/60 dark:bg-slate-800/40">Award Package</td>
                {scholarships.map(s => (
                  <td key={s.id} className="p-4">
                    <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm block">
                      {s.amount}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500">
                      {s.fundingType} Coverage
                    </span>
                  </td>
                ))}
              </tr>

              {/* Min CGPA */}
              <tr>
                <td className="p-4 font-black text-[#0A192F] dark:text-white bg-white/60 dark:bg-slate-800/40">Min CGPA Required</td>
                {scholarships.map(s => (
                  <td key={s.id} className="p-4 font-black text-[#0A192F] dark:text-white">
                    {s.minGpa.toFixed(2)} / 4.0
                  </td>
                ))}
              </tr>

              {/* Field of Study */}
              <tr>
                <td className="p-4 font-black text-[#0A192F] dark:text-white bg-white/60 dark:bg-slate-800/40">Field of Study</td>
                {scholarships.map(s => (
                  <td key={s.id} className="p-4 font-bold text-slate-800 dark:text-slate-200">
                    {s.fieldOfStudy}
                  </td>
                ))}
              </tr>

              {/* Language Cut-off */}
              <tr>
                <td className="p-4 font-black text-[#0A192F] dark:text-white bg-white/60 dark:bg-slate-800/40">Language Test</td>
                {scholarships.map(s => (
                  <td key={s.id} className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                    {s.minIelts ? `IELTS ${s.minIelts}+` : ''}
                    {s.minIelts && s.minToefl ? ' or ' : ''}
                    {s.minToefl ? `TOEFL ${s.minToefl}+` : ''}
                    {!s.minIelts && !s.minToefl ? 'Not mandatory' : ''}
                  </td>
                ))}
              </tr>

              {/* Deadline & Urgency */}
              <tr>
                <td className="p-4 font-black text-[#0A192F] dark:text-white bg-white/60 dark:bg-slate-800/40">Deadline</td>
                {scholarships.map(s => (
                  <td key={s.id} className="p-4">
                    <DeadlineBadge deadlineInfo={s.deadlineInfo} />
                    <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-500 mt-1">
                      {new Date(s.applicationDeadline).toLocaleDateString()}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Required Documents */}
              <tr>
                <td className="p-4 font-black text-[#0A192F] dark:text-white bg-white/60 dark:bg-slate-800/40">Required Documents</td>
                {scholarships.map(s => (
                  <td key={s.id} className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {s.requiredDocuments.split(',').map(d => (
                        <span key={d} className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300 shadow-2xs">
                          {d.trim()}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Actions */}
              <tr>
                <td className="p-4 font-black text-[#0A192F] dark:text-white bg-white/60 dark:bg-slate-800/40">Actions</td>
                {scholarships.map(s => (
                  <td key={s.id} className="p-4">
                    <Link
                      to={`/scholarships/${s.id}`}
                      className="inline-block w-full text-center px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors shadow-2xs"
                    >
                      Check Eligibility
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
