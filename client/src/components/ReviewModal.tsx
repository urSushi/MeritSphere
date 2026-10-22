import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/index.js';
import { Star, CheckCircle2, X, Sparkles, Send } from 'lucide-react';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const RATING_LABELS = [
  'Select Rating',
  'Needs Improvement',
  'Fair Experience',
  'Good & Helpful',
  'Very Good Platform',
  'Exceptional Experience'
];

export const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();

  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [name, setName] = useState<string>(user?.name || '');
  const [role, setRole] = useState<string>(
    user?.role === 'STUDENT'
      ? 'Student Scholar'
      : user?.role === 'PROVIDER'
      ? 'Scholarship Provider'
      : user?.role === 'ADMIN'
      ? 'Institutional Admin'
      : 'Applicant'
  );
  const [affiliation, setAffiliation] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please provide your name.');
      return;
    }
    if (!comment.trim() || comment.trim().length < 15) {
      setError('Please write at least 15 characters to provide meaningful feedback.');
      return;
    }

    setLoading(true);
    try {
      await api.meta.createReview({
        name: name.trim(),
        email: user?.email || '',
        role: role.trim(),
        rating,
        comment: comment.trim(),
        affiliation: affiliation.trim() || 'Global Scholar'
      });

      setSubmitted(true);
      if (onSuccess) onSuccess();

      setTimeout(() => {
        setSubmitted(false);
        setComment('');
        setAffiliation('');
        onClose();
      }, 1600);
    } catch (err: any) {
      setError(err.message || 'Failed to submit review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
    >
      <div
        className="bg-white dark:bg-[#101827] w-full max-w-[460px] max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
      >
        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-black text-[#0A192F] dark:text-white">
              Thank You for Your Feedback!
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs mx-auto leading-relaxed">
              Your verified review has been submitted and added to the community testimonies feed.
            </p>
          </div>
        ) : (
          <div>
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800/80 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/80 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h2 id="review-modal-title" className="text-sm font-black text-[#0A192F] dark:text-white leading-tight">
                    Drop a Review
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Rate and review your MeritSphere experience
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-2.5 mb-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Star Rating Picker */}
              <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] font-bold text-[#0A192F] dark:text-slate-200">
                  Your Rating
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const isHighlighted = (hoverRating || rating) >= starValue;
                      return (
                        <button
                          key={starValue}
                          type="button"
                          onClick={() => setRating(starValue)}
                          onMouseEnter={() => setHoverRating(starValue)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="p-0.5 hover:scale-110 transition-transform focus:outline-none cursor-pointer"
                          title={`${starValue} Stars`}
                        >
                          <Star
                            className={`w-4 h-4 transition-colors ${
                              isHighlighted
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 min-w-[50px] text-right">
                    {hoverRating || rating}.0
                  </span>
                </div>
              </div>

              {/* Name & Role Row */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#0A192F] dark:text-slate-200 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Usmaan Abdul Jaleel Shisha"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#0A192F] dark:text-slate-200 mb-1">
                    Role / Category
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 shadow-2xs"
                  >
                    <option value="Student Scholar">Student Scholar</option>
                    <option value="Scholarship Winner">Scholarship Winner</option>
                    <option value="Master's / PhD Applicant">Applicant</option>
                    <option value="Scholarship Provider">Provider</option>
                    <option value="Academic Advisor">Advisor</option>
                  </select>
                </div>
              </div>

              {/* Affiliation / Institution */}
              <div>
                <label className="block text-[11px] font-bold text-[#0A192F] dark:text-slate-200 mb-1">
                  Affiliation / University <span className="font-normal text-slate-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  placeholder="e.g. Oxford Candidate, DAAD Fellow"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 shadow-2xs"
                />
              </div>

              {/* Review Comment */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-[#0A192F] dark:text-slate-200">
                    Review &amp; Feedback
                  </label>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {comment.length}/500
                  </span>
                </div>
                <textarea
                  required
                  rows={3}
                  maxLength={500}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us what you liked about the scholarship discovery, readiness meter, or platform..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 shadow-2xs leading-relaxed resize-none"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[#0A192F] dark:text-slate-200 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <span>Submitting...</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Review</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
