import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/index.js';
import { Scholarship } from '../types/index.js';
import { DeadlineBadge } from './DeadlineBadge.js';
import {
  GraduationCap,
  Building2,
  Award,
  Globe2,
  ExternalLink,
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface CountryFilter {
  code: string;
  label: string;
  countryName: string;
}

const COUNTRY_FILTERS: CountryFilter[] = [
  { code: 'all', label: 'All Destinations', countryName: 'Global Flagship Endowments' },
  { code: 'UK', label: '[UK] United Kingdom', countryName: 'United Kingdom' },
  { code: 'US', label: '[US] United States', countryName: 'United States' },
  { code: 'CA', label: '[CA] Canada', countryName: 'Canada' },
  { code: 'CH', label: '[CH] Switzerland', countryName: 'Switzerland' },
  { code: 'AU', label: '[AU] Australia', countryName: 'Australia' },
  { code: 'DE', label: '[DE] Germany', countryName: 'Germany' },
  { code: 'SG', label: '[SG] Singapore', countryName: 'Singapore' },
  { code: 'JP', label: '[JP] Japan', countryName: 'Japan' }
];

export const UniversityScholarshipsSection: React.FC = () => {
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [offers, setOffers] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState<number>(0);

  useEffect(() => {
    setLoading(true);
    api.scholarships.getUniversityOffers(selectedCountry)
      .then(res => {
        setOffers(res.offers || []);
        if (selectedCountry === 'all') {
          setTotalCount(res.total || 0);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedCountry]);

  const activeCountryMeta = COUNTRY_FILTERS.find(c => c.code === selectedCountry);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      {/* Section Header */}
      <div className="relative mb-8 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 text-xs font-bold mb-3 shadow-2xs">
            <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Direct University Endowments (2026–2027)</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0A192F] dark:text-[#F8FAFC] tracking-tight">
            Official University Scholarship Offers
          </h2>

          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mt-2 max-w-3xl font-medium leading-relaxed">
            Verified institutional funding, full tuition waivers, and monthly research stipends awarded directly by top-tier universities for international applicants.
          </p>
        </div>

        <Link
          to="/scholarships?universitySpecific=true"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow-md transition-all flex-shrink-0 cursor-pointer self-center sm:self-auto"
        >
          <span>Explore All Direct Offers</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Country Tabs Navigation */}
      <div className="mb-8">
        <div className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Globe2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>Select University Study Destination Country:</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-3 pt-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
          {COUNTRY_FILTERS.map((country) => {
            const isActive = selectedCountry === country.code;
            return (
              <button
                key={country.code}
                onClick={() => setSelectedCountry(country.code)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex-shrink-0 border cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
                    : 'bg-[#EEF2F6] dark:bg-[#161E2E] text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-2xs'
                }`}
              >
                {country.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Country Summary Bar */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs text-xs font-semibold text-slate-700 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>
            Destination Focus: <strong className="text-[#0A192F] dark:text-white font-extrabold">{activeCountryMeta?.countryName}</strong>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold">
            {offers.length} {offers.length === 1 ? 'Program' : 'Programs'} Available
          </span>
          {totalCount > 0 && selectedCountry !== 'all' && (
            <span className="text-slate-500 dark:text-slate-400">
              ({totalCount} Total Catalog Offers)
            </span>
          )}
        </div>
      </div>

      {/* Offers Grid */}
      {loading && offers.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] rounded-3xl border border-slate-300 dark:border-slate-700 p-6 animate-pulse space-y-4"
            >
              <div className="h-5 bg-slate-300 dark:bg-slate-700 rounded-lg w-1/3" />
              <div className="h-7 bg-slate-300 dark:bg-slate-700 rounded-lg w-3/4" />
              <div className="h-20 bg-slate-300 dark:bg-slate-700 rounded-2xl" />
              <div className="h-12 bg-slate-300 dark:bg-slate-700 rounded-lg" />
            </div>
          ))}
        </div>
      ) : offers.length === 0 ? (
        <div className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] rounded-3xl border border-slate-300 dark:border-slate-700 p-12 text-center space-y-4">
          <GraduationCap className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-lg font-black text-[#0A192F] dark:text-white">
            No University Offers Found for this Selection
          </h3>
          <p className="text-xs text-slate-700 dark:text-slate-300 max-w-md mx-auto font-medium">
            We are continuously verifying new academic intake cycles. Switch to another destination country tab or browse our global scholarship catalog.
          </p>
          <button
            onClick={() => setSelectedCountry('all')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
          >
            Show All Countries
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((sch) => (
            <div
              key={sch.id}
              className="grey-box bg-[#EEF2F6] dark:bg-[#1E293B] rounded-3xl border border-slate-300 dark:border-slate-700 p-6 sm:p-7 flex flex-col justify-between hover:shadow-lg hover:border-blue-400 dark:hover:border-blue-500 transition-all group floating-card"
            >
              <div>
                {/* University Header Row */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-700 dark:text-blue-400">
                      <Building2 className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{sch.university?.name || 'Direct University Offer'}</span>
                    </div>
                    <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mt-0.5">
                      {sch.university?.city && `${sch.university.city}, `}
                      [{sch.university?.country?.code || 'INT'}] {sch.university?.country?.name}
                    </div>
                  </div>

                  {sch.university?.worldRanking && (
                    <div className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-[11px] font-black text-[#0A192F] dark:text-white shadow-2xs flex-shrink-0 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      <span>Rank #{sch.university.worldRanking}</span>
                    </div>
                  )}
                </div>

                {/* Scholarship Title */}
                <h3 className="text-base sm:text-lg font-black text-[#0A192F] dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">
                  {sch.title}
                </h3>

                {/* Degree & Funding Badges */}
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white border border-slate-300 dark:border-slate-700 shadow-2xs">
                    {sch.degreeLevel}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shadow-2xs">
                    {sch.fundingType === 'Full' ? 'Fully Funded' : 'Tuition Award'}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-2xs">
                    Direct Endowment
                  </span>
                </div>

                {/* Award Package Box (Pure White / High Contrast Typography) */}
                <div className="award-package-box mt-4 p-4 rounded-2xl bg-[#0A192F] dark:bg-[#080E1A] border border-slate-700/90 shadow-sm">
                  <div className="award-package-label text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Direct Institutional Award Package</span>
                  </div>
                  <div className="award-package-amount text-sm sm:text-base font-black text-emerald-400 mt-1 leading-snug">
                    {sch.amount}
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-800 dark:text-slate-200 mt-3.5 line-clamp-3 font-medium leading-relaxed">
                  {sch.description}
                </p>

                {/* Key Eligibility Snippet */}
                <div className="mt-4 pt-3 border-t border-slate-300 dark:border-slate-700/80 space-y-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <div className="flex items-center justify-between">
                    <span>Minimum CGPA:</span>
                    <strong className="text-[#0A192F] dark:text-white font-black">{sch.minGpa.toFixed(2)} / 4.0</strong>
                  </div>
                  {(sch.minIelts || sch.minToefl) && (
                    <div className="flex items-center justify-between">
                      <span>Language Proficiency:</span>
                      <strong className="text-[#0A192F] dark:text-white font-black">
                        {sch.minIelts ? `IELTS ${sch.minIelts}` : ''}
                        {sch.minIelts && sch.minToefl ? ' / ' : ''}
                        {sch.minToefl ? `TOEFL ${sch.minToefl}` : ''}
                      </strong>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span>Application Deadline:</span>
                    <DeadlineBadge deadlineInfo={sch.deadlineInfo} />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-5 border-t border-slate-300 dark:border-slate-700 flex items-center gap-2">
                <Link
                  to={`/scholarships/${sch.id}`}
                  className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs text-center transition-colors shadow-xs"
                >
                  View Details &amp; Apply
                </Link>

                {sch.officialLink && (
                  <a
                    href={sch.officialLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Visit Official University Portal"
                    className="p-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500 rounded-xl transition-all shadow-2xs flex-shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
