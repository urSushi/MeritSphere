import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Scale, ArrowUp, Star } from 'lucide-react';
import { ReviewModal } from './ReviewModal.js';

export const FloatingUtilityBar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 160);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <aside
        aria-label="Quick Actions Floating Bar"
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ${
          scrolled ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="bg-[#F8FAFC]/95 dark:bg-[#161E2E]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-full px-3.5 sm:px-4 py-2 shadow-lg dark:shadow-xl flex items-center gap-1.5 sm:gap-2.5 text-[#0A192F] dark:text-slate-200">
          {/* Quick Search */}
          <Link
            to="/scholarships"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold text-[#0A192F] dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            title="Explore verified scholarships"
          >
            <Search className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="whitespace-nowrap">Explore</span>
          </Link>

          <span className="w-px h-4 bg-slate-200 dark:bg-slate-700" />

          {/* Quick Compare */}
          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold text-[#0A192F] dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            title="Compare scholarships side-by-side"
          >
            <Scale className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="whitespace-nowrap">Compare</span>
          </Link>

          <span className="w-px h-4 bg-slate-200 dark:bg-slate-700" />

          {/* Drop Review Button */}
          <button
            onClick={() => setShowReviewModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold text-[#0A192F] dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white dark:hover:bg-slate-800 transition-colors group cursor-pointer"
            title="Drop a platform review"
          >
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400/30 group-hover:fill-amber-400 transition-colors" />
            <span className="whitespace-nowrap">Review</span>
          </button>

          <span className="w-px h-4 bg-slate-200 dark:bg-slate-700" />

          {/* Scroll To Top */}
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold text-[#0A192F] dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-800 transition-colors group cursor-pointer"
            title="Back to Top"
          >
            <ArrowUp className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 group-hover:-translate-y-0.5 transition-transform" />
            <span className="whitespace-nowrap hidden sm:inline">Top</span>
          </button>
        </div>
      </aside>

      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
      />
    </>
  );
};
