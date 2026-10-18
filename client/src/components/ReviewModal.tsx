import React, { useState } from 'react';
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-[#101827] w-full max-w-lg rounded-3xl border border-slate-300 dark:border-slate-800 shadow-2xl p-6 sm:p-8 relative overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-[#0A192F] dark:text-white">
              Thank You for Your Feedback!
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs mx-auto leading-relaxed">
              Your verified review has been submitted and added to the community testimonies feed.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Community Review</span>
              </div>
              <h2 id="review-modal-title" className="text-xl font-black text-[#0A192F] dark:text-white">
                Drop a Platform Review
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Share your experience with MeritSphere to assist fellow scholars and applicants worldwide.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Star Rating Picker */}
              <div>
                <label className="block text-xs font-bold text-[#0A192F] dark:text-slate-200 mb-1.5">
                  Rating
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const isHighlighted = (hoverRating || rating) >= starValue;
                      return (
                        <button
                          key={starValue}
                          type="button"
                          onClick={() => setRating(starValue)}
                          onMouseEnter={() => setHoverRating(starValue)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="p-1 rounded-lg hover:scale-110 transition-transform focus:outline-none cursor-pointer"
                          title={`${starValue} Stars`}
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              isHighlighted
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    {RATING_LABELS[hoverRating || rating]}
                  </span>
                </div>
              </div>

              {/* Name & Role Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0A192F] dark:text-slate-200 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0A192F] dark:text-slate-200 mb-1">
                    Role / Category
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 shadow-2xs"
                  >
                    <option value="Student Scholar">Student Scholar</option>
                    <option value="Scholarship Winner">Scholarship Winner</option>
                    <option value="Master's / PhD Applicant">Master's / PhD Applicant</option>
                    <option value="Scholarship Provider">Scholarship Provider</option>
                    <option value="Academic Advisor">Academic Advisor</option>
                    <option value="University Partner">University Partner</option>
                  </select>
                </div>
              </div>

              {/* Affiliation / Institution */}
              <div>
                <label className="block text-xs font-bold text-[#0A192F] dark:text-slate-200 mb-1">
                  Affiliation / University <span className="font-normal text-slate-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  placeholder="e.g. Oxford Applicant, DAAD Fellow, Computer Science"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 shadow-2xs"
                />
              </div>

              {/* Review Comment */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-[#0A192F] dark:text-slate-200">
                    Your Review & Experience
                  </label>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {comment.length}/500
                  </span>
                </div>
                <textarea
                  required
                  rows={4}
                  maxLength={500}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us what you liked about the scholarship discovery, readiness meter, document vault, or eligibility engine..."
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0A192F] dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 shadow-2xs leading-relaxed"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-[#0A192F] dark:text-slate-200 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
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
    </div>
  );
};
