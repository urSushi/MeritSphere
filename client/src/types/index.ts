export type UserRole = 'STUDENT' | 'PROVIDER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  dateOfBirth?: string | null;
  studentProfile?: StudentProfile | null;
  providerProfile?: ProviderProfile | null;
  stats?: {
    applications: number;
    documents: number;
    savedScholarships: number;
    achievements: number;
  };
  unreadNotifications?: number;
}

export interface StudentProfile {
  id: string;
  userId: string;
  educationLevel: string;
  fieldOfStudy: string;
  gpa: number;
  toeflScore?: number | null;
  ieltsScore?: number | null;
  greScore?: number | null;
  skills: string;
  achievements: string;
  preferredCountry: string;
  preferredUniversity?: string | null;
  preferredDegree: string;
  fundingPreference: string;
  completionPercentage: number;
}

export interface ProviderProfile {
  id: string;
  userId: string;
  organizationName: string;
  type: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  website?: string | null;
  logo?: string | null;
  isVerified: boolean;
}

export interface Country {
  id: string;
  code: string;
  name: string;
  continent: string;
  flagEmoji: string;
  description: string;
  universities?: University[];
}

export interface University {
  id: string;
  countryId: string;
  name: string;
  website?: string | null;
  worldRanking?: number | null;
  logo?: string | null;
  city: string;
  country?: Country;
  _count?: {
    scholarships: number;
  };
}

export interface DeadlineInfo {
  deadline: string;
  daysRemaining: number;
  hoursRemaining: number;
  urgency: 'CRITICAL' | 'WARNING' | 'NORMAL' | 'EXPIRED';
  isExpired: boolean;
  formatted: string;
}

export interface MatchResult {
  score: number;
  percentage: number;
  reasons: string[];
  fieldMatch: boolean;
  gpaMatch: boolean;
  degreeMatch: boolean;
  countryMatch: boolean;
  languageMatch: boolean;
}

export interface EligibilityResult {
  status: 'Eligible' | 'Partially Eligible' | 'Not Eligible';
  percentage: number;
  matchedCriteria: string[];
  missingCriteria: string[];
  breakdown: {
    gpaPassed: boolean;
    degreePassed: boolean;
    languagePassed: boolean;
    fieldPassed: boolean;
  };
}

export interface ChecklistItem {
  id: string;
  label: string;
  isComplete: boolean;
  isMandatory: boolean;
  type: 'PROFILE' | 'DOCUMENT' | 'ELIGIBILITY' | 'DEADLINE';
  detail?: string;
}

export interface ReadinessResult {
  score: number;
  level: 'High' | 'Medium' | 'Low';
  items: ChecklistItem[];
  missingDocuments: string[];
  uploadedDocuments: string[];
}

export interface Scholarship {
  id: string;
  providerId: string;
  universityId?: string | null;
  title: string;
  description: string;
  amount: string;
  fundingType: string;
  degreeLevel: string;
  fieldOfStudy: string;
  minGpa: number;
  minIelts?: number | null;
  minToefl?: number | null;
  eligibleCountries: string;
  requiredDocuments: string;
  applicationDeadline: string;
  isVerified: boolean;
  officialLink: string;
  isUniversitySpecific?: boolean;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminRemarks?: string | null;
  createdAt?: string;
  provider?: ProviderProfile;
  university?: University | null;
  deadlineInfo?: DeadlineInfo;
  matchInfo?: MatchResult | null;
  matchResult?: MatchResult | null;
  eligibilityResult?: EligibilityResult | null;
  applicationStatus?: string | null;
  readinessResult?: ReadinessResult | null;
  isSaved?: boolean;
  _count?: {
    applications: number;
  };
}

export interface DocumentType {
  id: string;
  name: string;
  code: string;
  description: string;
  isMandatory: boolean;
}

export interface Document {
  id: string;
  userId: string;
  docTypeId: string;
  title: string;
  filePath: string;
  fileName: string;
  fileSize: number;
  uploadDate: string;
  expiryDate?: string | null;
  isVerified: boolean;
  docType: DocumentType;
  isExpired?: boolean;
  daysToExpiry?: number | null;
  usedInApplicationsCount?: number;
}

export type ApplicationStatus =
  | 'Saved'
  | 'Preparing'
  | 'Documents Ready'
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Rejected';

export interface Application {
  id: string;
  studentId: string;
  scholarshipId: string;
  applicationDate: string;
  status: ApplicationStatus;
  remarks?: string | null;
  readinessScore: number;
  scholarship: Scholarship;
  student?: {
    name: string;
    email: string;
    studentProfile?: StudentProfile | null;
  };
  documents?: {
    id: string;
    document: Document;
  }[];
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  isEarned?: boolean;
  earnedAt?: string | null;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'DEADLINE' | 'STATUS' | 'MATCH' | 'DOCUMENT' | 'SYSTEM';
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

export interface SuccessStory {
  id: string;
  title: string;
  story: string;
  winnerYear: number;
  destinationCountry: string;
  isFeatured: boolean;
  student?: { name: string };
  scholarship?: { title: string; amount: string };
}

export interface RoadmapStep {
  step: number;
  title: string;
  description: string;
  isCompleted: boolean;
  link: string;
  badge?: string;
}

export interface RoadmapData {
  progress: number;
  completedSteps: number;
  totalSteps: number;
  steps: RoadmapStep[];
}

export interface Review {
  id: string;
  userId?: string | null;
  name: string;
  email?: string;
  role: string;
  rating: number;
  comment: string;
  affiliation?: string;
  isFeatured?: boolean;
  createdAt: string;
}

// Feature 1: Scholarship Match Simulator Types
export interface SimulationInput {
  currentGpa?: number;
  currentIeltsScore?: number | null;
  currentToeflScore?: number | null;
  currentGreScore?: number | null;
  currentFieldOfStudy?: string;
  currentPreferredDegree?: string;
  currentSkills?: string;
  gpa?: number;
  ieltsScore?: number | null;
  toeflScore?: number | null;
  greScore?: number | null;
  fieldOfStudy?: string;
  preferredDegree?: string;
  preferredCountry?: string;
  skills?: string;
}

export interface UnlockedScholarship {
  id: string;
  title: string;
  amount: string;
  fundingType: string;
  degreeLevel: string;
  fieldOfStudy: string;
  officialLink: string;
  university?: {
    name: string;
    city: string;
    country?: {
      name: string;
      code: string;
    } | null;
  } | null;
  provider?: {
    organizationName: string;
  } | null;
  deadlineInfo: DeadlineInfo;
  baselineScore: number;
  simulatedScore: number;
  scoreDelta: number;
  baselineStatus: 'Eligible' | 'Partially Eligible' | 'Not Eligible';
  simulatedStatus: 'Eligible' | 'Partially Eligible' | 'Not Eligible';
  isNewlyEligible: boolean;
  unlockedRequirements: string[];
  remainingBottlenecks: string[];
}

export interface SimulationResult {
  baseline: {
    gpa: number;
    ieltsScore: number | null;
    toeflScore: number | null;
    greScore: number | null;
    fieldOfStudy: string;
    preferredDegree: string;
    eligibleCount: number;
    partiallyEligibleCount: number;
    averageScore: number;
  };
  simulated: {
    gpa: number;
    ieltsScore: number | null;
    toeflScore: number | null;
    greScore: number | null;
    fieldOfStudy: string;
    preferredDegree: string;
    eligibleCount: number;
    partiallyEligibleCount: number;
    averageScore: number;
  };
  summary: {
    newlyEligibleCount: number;
    scoreImprovedCount: number;
    averageScoreDelta: number;
    keyTakeaway: string;
  };
  unlockedOpportunities: UnlockedScholarship[];
  topBottlenecks: {
    criterion: string;
    count: number;
    detail: string;
  }[];
}

// Feature 2: Smart Application Workload Planner Types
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
