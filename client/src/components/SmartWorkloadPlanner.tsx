import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/index.js';
import { WorkloadPlanResult, PlannerTaskItem, DeadlineConflict } from '../types/index.js';
import {
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ListChecks,
  Plus,
  Trash2,
  ExternalLink,
  FileText,
  Layers,
  Sparkles,
  Award,
  Upload,
  UserCheck,
  BookOpen,
  X
} from 'lucide-react';

interface Props {
  onPlanUpdated?: () => void;
}

export const SmartWorkloadPlanner: React.FC<Props> = ({ onPlanUpdated }) => {
  const [loading, setLoading] = useState(true);
  const [planData, setPlanData] = useState<WorkloadPlanResult | null>(null);
  const [activeTab, setActiveTab] = useState<'TODAY' | 'THIS_WEEK' | 'LATER'>('TODAY');

  // Custom task modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [submittingTask, setSubmittingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<'DOCUMENT' | 'RECOMMENDATION' | 'ESSAY' | 'EXAM' | 'GENERAL'>('DOCUMENT');
  const [newTaskUrgency, setNewTaskUrgency] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('MEDIUM');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');

  const fetchPlan = () => {
    setLoading(true);
    api.student.getWorkloadPlan()
      .then(res => {
        setPlanData(res);
      })
      .catch(err => {
        console.error('Failed to fetch workload plan:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const handleToggleTask = async (task: PlannerTaskItem) => {
    if (task.isCustom) {
      try {
        await api.student.togglePlannerTask(task.id);
        fetchPlan();
        if (onPlanUpdated) onPlanUpdated();
      } catch (err) {
        console.error('Failed to toggle task:', err);
      }
    } else {
      // Local optimistic toggle for display feedback
      if (planData) {
        const updatedAll = planData.allTasks.map(t =>
          t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t
        );
        const updatedToday = planData.tasks.today.map(t =>
          t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t
        );
        const updatedWeek = planData.tasks.thisWeek.map(t =>
          t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t
        );
        const updatedLater = planData.tasks.later.map(t =>
          t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t
        );

        setPlanData({
          ...planData,
          summary: {
            ...planData.summary,
            completedTasks: updatedAll.filter(t => t.isCompleted).length,
            pendingTasks: updatedAll.filter(t => !t.isCompleted).length
          },
          allTasks: updatedAll,
          tasks: {
            today: updatedToday,
            thisWeek: updatedWeek,
            later: updatedLater
          }
        });
      }
    }
  };

  const handleDeleteTask = async (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.student.deletePlannerTask(taskId);
      fetchPlan();
      if (onPlanUpdated) onPlanUpdated();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    setSubmittingTask(true);
    try {
      await api.student.createPlannerTask({
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
        category: newTaskCategory,
        urgency: newTaskUrgency,
        dueDate: newTaskDueDate || undefined
      });
      setShowAddModal(false);
      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskDueDate('');
      fetchPlan();
      if (onPlanUpdated) onPlanUpdated();
    } catch (err) {
      console.error('Failed to create task:', err);
    } finally {
      setSubmittingTask(false);
    }
  };

  const currentTasks = planData?.tasks ? planData.tasks[activeTab === 'TODAY' ? 'today' : activeTab === 'THIS_WEEK' ? 'thisWeek' : 'later'] : [];

  const completionRate = planData?.summary.totalTasks
    ? Math.round((planData.summary.completedTasks / planData.summary.totalTasks) * 100)
    : 0;

  return (
    <div className="bg-[#EEF2F6] dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-300 dark:border-slate-700">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold">
            <ListChecks className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Daily Preparation Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#0A192F] dark:text-white">
            Smart Application Workload Planner
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium max-w-2xl">
            Calculates upcoming deadlines, missing document lead times, and overlapping targets to provide a prioritized schedule of what to complete today.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Custom Task</span>
        </button>
      </div>

      {/* Overlapping Deadlines Clash Alert Banner */}
      {planData?.conflicts && planData.conflicts.length > 0 && (
        <div className="space-y-3">
          {planData.conflicts.map(conflict => (
            <div
              key={conflict.id}
              className={`p-4 sm:p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs ${
                conflict.severity === 'CRITICAL'
                  ? 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-300 dark:border-rose-900 text-rose-950 dark:text-rose-200'
                  : 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-900 text-amber-950 dark:text-amber-200'
              }`}
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    conflict.severity === 'CRITICAL'
                      ? 'bg-rose-200 dark:bg-rose-900 text-rose-900 dark:text-rose-100'
                      : 'bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100'
                  }`}>
                    Overlapping Deadline Clash Detected
                  </span>
                  <span className="text-xs font-bold">
                    Window: {conflict.windowDays === 0 ? 'Same Day' : `${conflict.windowDays} Days Apart`}
                  </span>
                </div>

                <div className="text-sm font-black">
                  {conflict.message}
                </div>

                <div className="text-xs font-medium opacity-90 leading-relaxed">
                  Target Scholarships: <strong>{conflict.scholarshipTitles.join(' + ')}</strong>
                </div>

                <p className="text-[11px] font-semibold pt-1 text-slate-800 dark:text-slate-200">
                  Recommendation: {conflict.recommendation}
                </p>
              </div>

              <Link
                to="/documents"
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-bold text-[#0A192F] dark:text-white flex items-center justify-center gap-1.5 shadow-2xs flex-shrink-0 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-blue-600" />
                <span>Resolve Shared Vault Docs</span>
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Today's Priorities</div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-0.5">
            {planData?.summary.urgentTodayCount || 0}
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold">Immediate attention</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Shared Documents</div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-0.5">
            {planData?.summary.sharedDocumentsCount || 0}
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold">Multi-target unlocks</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Pending Tasks</div>
          <div className="text-2xl font-black text-slate-800 dark:text-white mt-0.5">
            {planData?.summary.pendingTasks || 0}
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold">Across all deadlines</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Overall Progress</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
            {completionRate}%
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold">
            {planData?.summary.completedTasks || 0} of {planData?.summary.totalTasks || 0} ready
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-300 dark:border-slate-700 pb-3 flex-wrap">
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('TODAY')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'TODAY'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Today's Priorities</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
              {planData?.tasks.today.length || 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('THIS_WEEK')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'THIS_WEEK'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>This Week's Focus</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
              {planData?.tasks.thisWeek.length || 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('LATER')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'LATER'
                ? 'bg-slate-700 text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Strategic / Later</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
              {planData?.tasks.later.length || 0}
            </span>
          </button>
        </div>

        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
          Click checkbox to record completion
        </span>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500 font-semibold">
            Calculating optimal workload distribution...
          </div>
        ) : currentTasks.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <p className="text-xs text-slate-700 dark:text-slate-300 font-bold">
              No tasks scheduled in this timeframe!
            </p>
            <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
              All critical actions for this window are up to date or already verified in your Document Vault.
            </p>
          </div>
        ) : (
          currentTasks.map(task => (
            <div
              key={task.id}
              onClick={() => handleToggleTask(task)}
              className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs ${
                task.isCompleted
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 opacity-80'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600'
              }`}
            >
              <div className="flex items-start gap-3.5 flex-1">
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => handleToggleTask(task)}
                  onClick={e => e.stopPropagation()}
                  className="mt-1 w-4 h-4 rounded text-blue-600 accent-blue-600 focus:ring-0 cursor-pointer flex-shrink-0"
                />

                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      task.urgency === 'HIGH'
                        ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        : task.urgency === 'MEDIUM'
                        ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}>
                      {task.urgency} Urgency
                    </span>

                    {task.impactBadge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        {task.impactBadge}
                      </span>
                    )}

                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      Suggested Lead Time: {task.leadDaysNeeded} days
                    </span>
                  </div>

                  <h4 className={`text-sm font-black text-[#0A192F] dark:text-white ${
                    task.isCompleted ? 'line-through text-slate-500 dark:text-slate-500' : ''
                  }`}>
                    {task.title}
                  </h4>

                  <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-snug">
                    {task.description}
                  </p>
                </div>
              </div>

              {/* Actions & Deadline */}
              <div className="flex items-center sm:flex-col items-end gap-2 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-black text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-0.5 rounded-md border border-rose-200 dark:border-rose-900">
                  {task.deadlineFormatted}
                </span>

                <div className="flex items-center gap-2">
                  <Link
                    to={task.actionUrl}
                    onClick={e => e.stopPropagation()}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-2xs"
                  >
                    <span>{task.actionText}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  {task.isCustom && (
                    <button
                      type="button"
                      onClick={e => handleDeleteTask(task.id, e)}
                      className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Delete custom task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Custom Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-black text-[#0A192F] dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" />
                <span>Create Custom Preparation Task</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#0A192F] dark:text-slate-200">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Schedule meeting with Prof. Henderson for recommendation"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#0A192F] dark:text-slate-200">
                    Category
                  </label>
                  <select
                    value={newTaskCategory}
                    onChange={e => setNewTaskCategory(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="DOCUMENT">Document Upload</option>
                    <option value="RECOMMENDATION">Recommendation Letter</option>
                    <option value="ESSAY">Statement of Purpose / Essay</option>
                    <option value="EXAM">Language Exam</option>
                    <option value="GENERAL">General Preparation</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#0A192F] dark:text-slate-200">
                    Urgency Priority
                  </label>
                  <select
                    value={newTaskUrgency}
                    onChange={e => setNewTaskUrgency(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="HIGH">High (Today)</option>
                    <option value="MEDIUM">Medium (This Week)</option>
                    <option value="LOW">Low (Later)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0A192F] dark:text-slate-200">
                  Target Due Date
                </label>
                <input
                  type="date"
                  value={newTaskDueDate}
                  onChange={e => setNewTaskDueDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#0A192F] dark:text-slate-200">
                  Description / Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={newTaskDescription}
                  onChange={e => setNewTaskDescription(e.target.value)}
                  placeholder="Additional context or checklist items..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-[#0A192F] dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTask}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition-colors cursor-pointer"
                >
                  {submittingTask ? 'Saving Task...' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
