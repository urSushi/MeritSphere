import { parseDeadline } from './deadlineService.js';

export interface PlannerTaskItem {
  id: string;
  title: string;
  description: string;
  category: 'DOCUMENT' | 'RECOMMENDATION' | 'ESSAY' | 'EXAM' | 'GENERAL';
  urgency: 'HIGH' | 'MEDIUM' | 'LOW';
  timeframe: 'TODAY' | 'THIS_WEEK' | 'LATER';
  leadDaysNeeded: number;
  daysRemaining: number;
  deadlineFormatted: string;
  actionUrl: string;
  actionText: string;
  isCompleted: boolean;
  isCustom?: boolean;
  scholarshipTitle?: string;
  scholarshipId?: string;
  sharedCount?: number;
  impactBadge?: string;
}

export interface DeadlineConflict {
  id: string;
  severity: 'CRITICAL' | 'WARNING';
  windowDays: number;
  scholarshipTitles: string[];
  scholarshipIds: string[];
  earliestDeadline: string;
  latestDeadline: string;
  message: string;
  recommendation: string;
}

export interface WorkloadPlanResult {
  summary: {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    urgentTodayCount: number;
    conflictsCount: number;
    sharedDocumentsCount: number;
  };
  conflicts: DeadlineConflict[];
  tasks: {
    today: PlannerTaskItem[];
    thisWeek: PlannerTaskItem[];
    later: PlannerTaskItem[];
  };
  allTasks: PlannerTaskItem[];
}

const DOCUMENT_LEAD_TIMES: Record<string, { days: number; category: 'DOCUMENT' | 'RECOMMENDATION' | 'ESSAY' | 'EXAM'; label: string; actionText: string; actionUrl: string }> = {
  LOR: {
    days: 21,
    category: 'RECOMMENDATION',
    label: 'Letters of Recommendation (LOR)',
    actionText: 'Request from Recommenders',
    actionUrl: '/documents'
  },
  LANGUAGE_TEST: {
    days: 14,
    category: 'EXAM',
    label: 'English Proficiency Scorecard (IELTS / TOEFL)',
    actionText: 'Upload Test Scorecard',
    actionUrl: '/profile'
  },
  SOP: {
    days: 7,
    category: 'ESSAY',
    label: 'Statement of Purpose (SOP)',
    actionText: 'Upload Draft to Vault',
    actionUrl: '/documents'
  },
  CV: {
    days: 3,
    category: 'DOCUMENT',
    label: 'Academic Curriculum Vitae (CV)',
    actionText: 'Upload Updated CV',
    actionUrl: '/documents'
  },
  TRANSCRIPT: {
    days: 3,
    category: 'DOCUMENT',
    label: 'Official Academic Transcript',
    actionText: 'Upload Certified Transcript',
    actionUrl: '/documents'
  },
  PASSPORT: {
    days: 2,
    category: 'DOCUMENT',
    label: 'Valid Passport / Government ID',
    actionText: 'Upload Passport Scan',
    actionUrl: '/documents'
  }
};

export function buildWorkloadPlan(
  applications: any[],
  savedScholarships: any[],
  userUploadedDocCodes: string[],
  customTasks: any[] = []
): WorkloadPlanResult {
  const now = new Date();

  // Combine target scholarships from active applications and saved bookmarks
  const targetMap = new Map<string, { scholarship: any; application?: any }>();

  applications.forEach(app => {
    if (app.scholarship) {
      targetMap.set(app.scholarship.id, {
        scholarship: app.scholarship,
        application: app
      });
    }
  });

  savedScholarships.forEach(s => {
    if (s.scholarship && !targetMap.has(s.scholarship.id)) {
      targetMap.set(s.scholarship.id, {
        scholarship: s.scholarship
      });
    }
  });

  const targetList = Array.from(targetMap.values());

  // 1. Detect Overlapping Deadlines (conflicts within 7 days of each other)
  const conflicts: DeadlineConflict[] = [];
  const activeTargetsWithDeadlines = targetList
    .map(t => ({
      id: t.scholarship.id,
      title: t.scholarship.title,
      deadline: new Date(t.scholarship.applicationDeadline),
      deadlineInfo: parseDeadline(t.scholarship.applicationDeadline)
    }))
    .filter(t => !t.deadlineInfo.isExpired)
    .sort((a, b) => a.deadline.getTime() - b.deadline.getTime());

  for (let i = 0; i < activeTargetsWithDeadlines.length; i++) {
    const current = activeTargetsWithDeadlines[i];
    const clashingGroup = [current];

    for (let j = i + 1; j < activeTargetsWithDeadlines.length; j++) {
      const next = activeTargetsWithDeadlines[j];
      const diffDays = Math.round((next.deadline.getTime() - current.deadline.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 7) {
        clashingGroup.push(next);
      }
    }

    if (clashingGroup.length > 1) {
      // Check if this conflict set has already been captured
      const idsKey = clashingGroup.map(g => g.id).sort().join('_');
      const alreadyCaptured = conflicts.some(c => c.scholarshipIds.sort().join('_') === idsKey);

      if (!alreadyCaptured) {
        const windowDays = Math.round((clashingGroup[clashingGroup.length - 1].deadline.getTime() - clashingGroup[0].deadline.getTime()) / (1000 * 60 * 60 * 24));
        const severity = windowDays <= 3 ? 'CRITICAL' : 'WARNING';
        conflicts.push({
          id: `conflict_${idsKey}`,
          severity,
          windowDays,
          scholarshipTitles: clashingGroup.map(g => g.title),
          scholarshipIds: clashingGroup.map(g => g.id),
          earliestDeadline: clashingGroup[0].deadlineInfo.formatted,
          latestDeadline: clashingGroup[clashingGroup.length - 1].deadlineInfo.formatted,
          message: `${clashingGroup.length} applications have overlapping deadlines within ${windowDays === 0 ? 'the same 24 hours' : `${windowDays} days`} (${clashingGroup[0].deadlineInfo.formatted} - ${clashingGroup[clashingGroup.length - 1].deadlineInfo.formatted}).`,
          recommendation: 'Frontload preparation for shared vault documents (Transcripts & CV) today to avoid submitting under time pressure.'
        });
      }
    }
  }

  // 2. Identify Shared Missing Documents vs Application-Specific Requirements
  const docToTargetsMap = new Map<string, { label: string; targets: { id: string; title: string; daysRemaining: number }[] }>();

  targetList.forEach(t => {
    const sch = t.scholarship;
    const deadlineInfo = parseDeadline(sch.applicationDeadline);
    if (deadlineInfo.isExpired) return;

    const reqDocs = (sch.requiredDocuments || 'TRANSCRIPT,CV,SOP,LOR')
      .split(',')
      .map((d: string) => d.trim().toUpperCase())
      .filter(Boolean);

    reqDocs.forEach((code: string) => {
      const meta = DOCUMENT_LEAD_TIMES[code] || {
        days: 5,
        category: 'DOCUMENT',
        label: `${code} Document`,
        actionText: 'Upload Document',
        actionUrl: '/documents'
      };

      if (!docToTargetsMap.has(code)) {
        docToTargetsMap.set(code, {
          label: meta.label,
          targets: []
        });
      }
      docToTargetsMap.get(code)!.targets.push({
        id: sch.id,
        title: sch.title,
        daysRemaining: deadlineInfo.daysRemaining
      });
    });
  });

  const generatedTasks: PlannerTaskItem[] = [];

  // Generate tasks for each document requirement
  docToTargetsMap.forEach((entry, docCode) => {
    const isCompleted = userUploadedDocCodes.includes(docCode);
    const meta = DOCUMENT_LEAD_TIMES[docCode] || {
      days: 5,
      category: 'DOCUMENT',
      label: `${docCode} Document`,
      actionText: 'Upload Document',
      actionUrl: '/documents'
    };

    // Find the most urgent deadline among the targets requiring this document
    const minDaysRemaining = Math.min(...entry.targets.map(t => t.daysRemaining));
    const nearestTarget = entry.targets.find(t => t.daysRemaining === minDaysRemaining) || entry.targets[0];
    const targetCount = entry.targets.length;

    // Determine timeframe based on lead time and days remaining
    let timeframe: 'TODAY' | 'THIS_WEEK' | 'LATER' = 'LATER';
    let urgency: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';

    // If remaining days minus lead days is <= 3, it is urgent today!
    const effectiveBuffer = minDaysRemaining - meta.days;
    if (effectiveBuffer <= 3 || minDaysRemaining <= 10) {
      timeframe = 'TODAY';
      urgency = 'HIGH';
    } else if (effectiveBuffer <= 14 || minDaysRemaining <= 25) {
      timeframe = 'THIS_WEEK';
      urgency = 'MEDIUM';
    } else {
      timeframe = 'LATER';
      urgency = 'LOW';
    }

    let description = '';
    let impactBadge = '';
    if (targetCount > 1) {
      impactBadge = `Unlocks ${targetCount} Targets`;
      description = `Required by ${entry.targets.map(t => t.title).slice(0, 2).join(', ')}${targetCount > 2 ? ` and ${targetCount - 2} more` : ''}. Uploading once to your Document Vault completes requirements across all of them.`;
    } else {
      description = `Required for ${nearestTarget.title}. Suggested lead time: ${meta.days} days before deadline.`;
    }

    generatedTasks.push({
      id: `task_doc_${docCode}`,
      title: `${isCompleted ? 'Verified' : 'Upload'} ${meta.label}`,
      description,
      category: meta.category,
      urgency,
      timeframe,
      leadDaysNeeded: meta.days,
      daysRemaining: minDaysRemaining,
      deadlineFormatted: `Due in ${minDaysRemaining}d`,
      actionUrl: meta.actionUrl,
      actionText: isCompleted ? 'View in Vault' : meta.actionText,
      isCompleted,
      scholarshipTitle: nearestTarget.title,
      scholarshipId: nearestTarget.id,
      sharedCount: targetCount,
      impactBadge: targetCount > 1 ? impactBadge : undefined
    });
  });

  // 3. Integrate Custom Planner Tasks
  customTasks.forEach(task => {
    let timeframe: 'TODAY' | 'THIS_WEEK' | 'LATER' = 'THIS_WEEK';
    let daysRemaining = 14;

    if (task.dueDate) {
      const d = new Date(task.dueDate);
      const diffMs = d.getTime() - now.getTime();
      daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
      if (daysRemaining <= 2) timeframe = 'TODAY';
      else if (daysRemaining <= 7) timeframe = 'THIS_WEEK';
      else timeframe = 'LATER';
    } else {
      if (task.urgency === 'HIGH') timeframe = 'TODAY';
      else if (task.urgency === 'MEDIUM') timeframe = 'THIS_WEEK';
      else timeframe = 'LATER';
    }

    generatedTasks.push({
      id: task.id,
      title: task.title,
      description: task.description || 'Personal preparation task',
      category: task.category || 'GENERAL',
      urgency: task.urgency || 'MEDIUM',
      timeframe,
      leadDaysNeeded: task.leadDays || 3,
      daysRemaining,
      deadlineFormatted: task.dueDate ? `Due in ${daysRemaining}d` : 'No set date',
      actionUrl: task.actionUrl || '/documents',
      actionText: task.actionText || 'Manage Task',
      isCompleted: !!task.isCompleted,
      isCustom: true,
      impactBadge: 'Custom'
    });
  });

  // Sort tasks within timeframes: incomplete first, then highest urgency, then lowest daysRemaining
  const sortComparator = (a: PlannerTaskItem, b: PlannerTaskItem) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
    const urgencyOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
    }
    return a.daysRemaining - b.daysRemaining;
  };

  const todayTasks = generatedTasks.filter(t => t.timeframe === 'TODAY').sort(sortComparator);
  const thisWeekTasks = generatedTasks.filter(t => t.timeframe === 'THIS_WEEK').sort(sortComparator);
  const laterTasks = generatedTasks.filter(t => t.timeframe === 'LATER').sort(sortComparator);

  const allSortedTasks = [...todayTasks, ...thisWeekTasks, ...laterTasks];

  const totalTasks = generatedTasks.length;
  const completedTasks = generatedTasks.filter(t => t.isCompleted).length;
  const pendingTasks = totalTasks - completedTasks;
  const urgentTodayCount = todayTasks.filter(t => !t.isCompleted).length;
  const sharedDocumentsCount = generatedTasks.filter(t => (t.sharedCount || 0) > 1).length;

  return {
    summary: {
      totalTasks,
      completedTasks,
      pendingTasks,
      urgentTodayCount,
      conflictsCount: conflicts.length,
      sharedDocumentsCount
    },
    conflicts,
    tasks: {
      today: todayTasks,
      thisWeek: thisWeekTasks,
      later: laterTasks
    },
    allTasks: allSortedTasks
  };
}
