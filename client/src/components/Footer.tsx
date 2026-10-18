import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShieldCheck, Heart, Sparkles, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0A192F] text-white border-t border-slate-800 mt-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">MeritSphere</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-medium footer-desc">
              Centralized scholarship discovery, automated eligibility checker, application readiness meter, and secure document vault for ambitious global scholars.
            </p>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Global Opportunities</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider mb-3">Discovery</h4>
            <ul className="space-y-2 text-xs text-slate-200 font-semibold">
              <li><Link to="/scholarships" className="text-slate-200 hover:text-white transition-colors">All Scholarships</Link></li>
              <li><Link to="/scholarships?fundingType=Full" className="text-slate-200 hover:text-white transition-colors">Fully Funded Programs</Link></li>
              <li><Link to="/compare" className="text-slate-200 hover:text-white transition-colors">Side-by-Side Comparison</Link></li>
              <li><Link to="/destinations" className="text-slate-200 hover:text-white transition-colors">Countries &amp; Universities</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider mb-3">Student Hub</h4>
            <ul className="space-y-2 text-xs text-slate-200 font-semibold">
              <li><Link to="/dashboard" className="text-slate-200 hover:text-white transition-colors">Personalized Dashboard</Link></li>
              <li><Link to="/documents" className="text-slate-200 hover:text-white transition-colors">Academic Document Vault</Link></li>
              <li><Link to="/dashboard" className="text-slate-200 hover:text-white transition-colors">7-Step Preparation Roadmap</Link></li>
              <li><Link to="/dashboard" className="text-slate-200 hover:text-white transition-colors">Achievement Badges</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider mb-3">Institutional Roles</h4>
            <ul className="space-y-2 text-xs text-slate-200 font-semibold">
              <li><Link to="/provider" className="text-slate-200 hover:text-white transition-colors">Scholarship Providers</Link></li>
              <li><Link to="/admin" className="text-slate-200 hover:text-white transition-colors">Administration Console</Link></li>
              <li><Link to="/login" className="text-slate-200 hover:text-white transition-colors">Institution Portal Login</Link></li>
              <li>
                <span className="inline-block mt-2 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-[11px] font-bold shadow-xs">
                  Web Technology Lab Project
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-300 font-medium gap-4 footer-muted">
          <p>© {new Date().getFullYear()} MeritSphere System. Built with professional Software Engineering principles.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Role-Based RBAC Architecture
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-300">
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              Global Standards
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
