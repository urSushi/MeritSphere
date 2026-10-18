import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/index.js';
import { Country, University } from '../types/index.js';
import { Globe, Building2, GraduationCap, ArrowRight, ExternalLink } from 'lucide-react';

export const DestinationsPage: React.FC = () => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'countries' | 'universities'>('countries');

  useEffect(() => {
    Promise.all([
      api.meta.getCountries(),
      api.meta.getUniversities()
    ])
      .then(([c, u]) => {
        setCountries(c);
        setUniversities(u);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-2.5">
          <Globe className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          Global Study Destinations
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Discover top study abroad hubs, government sponsorship destinations, and partner universities worldwide.
        </p>

        {/* Tab Switcher */}
        <div className="inline-flex p-1 bg-[#F8FAFC] dark:bg-slate-800 rounded-2xl gap-1 border border-slate-200 dark:border-slate-700 shadow-2xs">
          <button
            onClick={() => setActiveTab('countries')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'countries'
                ? 'bg-white dark:bg-slate-900 text-[#0A192F] dark:text-indigo-300 shadow-2xs border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Countries ({countries.length})
          </button>
          <button
            onClick={() => setActiveTab('universities')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'universities'
                ? 'bg-white dark:bg-slate-900 text-[#0A192F] dark:text-indigo-300 shadow-2xs border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Universities ({universities.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 bg-[#F8FAFC] dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800">
          <div className="inline-block w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Loading destinations...</p>
        </div>
      ) : activeTab === 'countries' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {countries.map(country => (
            <div
              key={country.id}
              className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-indigo-600 hover:shadow-md transition-all flex flex-col justify-between floating-card"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-white dark:bg-purple-950/60 text-[#0A192F] dark:text-purple-300 font-black text-sm flex items-center justify-center border border-slate-200 dark:border-purple-800 shadow-2xs">
                    {country.code}
                  </div>
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 shadow-2xs">
                    {country.continent}
                  </span>
                </div>

                <h3 className="text-lg font-black text-[#0A192F] dark:text-white">{country.name}</h3>
                <p className="text-xs text-slate-700 dark:text-slate-400 leading-relaxed font-medium">
                  {country.description}
                </p>
              </div>

              <div className="pt-5 mt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-blue-600 dark:text-indigo-400">
                  {country.universities?.length || 0} Leading Universities
                </span>
                <Link
                  to={`/scholarships?country=${country.code}`}
                  className="px-3 py-1.5 bg-white dark:bg-indigo-950/60 hover:bg-blue-50 dark:hover:bg-indigo-900/60 text-[#0A192F] dark:text-indigo-300 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors border border-slate-200 dark:border-slate-700 shadow-2xs"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-600" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {universities.map(uni => (
            <div
              key={uni.id}
              className="bg-[#F8FAFC] dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-indigo-600 hover:shadow-md transition-all flex flex-col justify-between floating-card"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-indigo-950/60 text-blue-600 dark:text-indigo-300 flex items-center justify-center font-bold text-xs border border-slate-200 dark:border-indigo-900 shadow-2xs">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  {uni.worldRanking && (
                    <span className="text-[11px] font-bold text-amber-800 dark:text-amber-400 bg-white dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800 shadow-2xs">
                      Rank #{uni.worldRanking} Worldwide
                    </span>
                  )}
                </div>

                <h3 className="text-base font-black text-[#0A192F] dark:text-white leading-snug">{uni.name}</h3>

                <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-2xs">[{uni.country?.code || 'INTL'}]</span>
                  <span>{uni.city}, {uni.country?.name}</span>
                </div>
              </div>

              <div className="pt-5 mt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                {uni.website && (
                  <a
                    href={uni.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-indigo-400 flex items-center gap-1"
                  >
                    <span>Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <Link
                  to={`/scholarships?search=${encodeURIComponent(uni.name)}`}
                  className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  <span>Scholarships</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
