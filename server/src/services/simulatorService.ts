import { calculateMatchScore, StudentProfileData } from './matchingService.js';
import { checkEligibility } from './eligibilityService.js';
import { parseDeadline } from './deadlineService.js';

export interface SimulationInput {
  // Baseline credentials (optional; defaults to student profile)
  currentGpa?: number;
  currentIeltsScore?: number | null;
  currentToeflScore?: number | null;
  currentGreScore?: number | null;
  currentFieldOfStudy?: string;
  currentPreferredDegree?: string;
  currentSkills?: string;

  // Simulated credentials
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
  deadlineInfo: any;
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

export function runScholarshipSimulation(
  currentProfile: any,
  scholarships: any[],
  input: SimulationInput
): SimulationResult {
  const baseGpa = typeof input.currentGpa === 'number' ? input.currentGpa : (typeof currentProfile.gpa === 'number' ? currentProfile.gpa : 3.0);
  const baseIelts = input.currentIeltsScore !== undefined ? input.currentIeltsScore : (currentProfile.ieltsScore ?? null);
  const baseToefl = input.currentToeflScore !== undefined ? input.currentToeflScore : (currentProfile.toeflScore ?? null);
  const baseGre = input.currentGreScore !== undefined ? input.currentGreScore : (currentProfile.greScore ?? null);
  const baseField = input.currentFieldOfStudy || currentProfile.fieldOfStudy || 'Computer Science';
  const baseDegree = input.currentPreferredDegree || currentProfile.preferredDegree || 'Masters';
  const baseCountry = currentProfile.preferredCountry || '';
  const baseSkills = input.currentSkills !== undefined ? input.currentSkills : (currentProfile.skills || '');

  const simGpa = typeof input.gpa === 'number' ? input.gpa : baseGpa;
  const simIelts = input.ieltsScore !== undefined ? input.ieltsScore : baseIelts;
  const simToefl = input.toeflScore !== undefined ? input.toeflScore : baseToefl;
  const simGre = input.greScore !== undefined ? input.greScore : baseGre;
  const simField = input.fieldOfStudy || baseField;
  const simDegree = input.preferredDegree || baseDegree;
  const simCountry = input.preferredCountry !== undefined ? input.preferredCountry : baseCountry;
  const simSkills = input.skills !== undefined ? input.skills : baseSkills;

  const baselineStudentData: StudentProfileData = {
    gpa: baseGpa,
    fieldOfStudy: baseField,
    preferredDegree: baseDegree,
    educationLevel: currentProfile.educationLevel || 'Undergraduate',
    preferredCountry: baseCountry,
    ieltsScore: baseIelts,
    toeflScore: baseToefl,
    skills: baseSkills
  };

  const simulatedStudentData: StudentProfileData = {
    gpa: simGpa,
    fieldOfStudy: simField,
    preferredDegree: simDegree,
    educationLevel: currentProfile.educationLevel || 'Undergraduate',
    preferredCountry: simCountry,
    ieltsScore: simIelts,
    toeflScore: simToefl,
    skills: simSkills
  };

  let baseEligibleCount = 0;
  let basePartialCount = 0;
  let baseScoreSum = 0;

  let simEligibleCount = 0;
  let simPartialCount = 0;
  let simScoreSum = 0;

  let newlyEligibleCount = 0;
  let scoreImprovedCount = 0;

  const unlockedOpportunities: UnlockedScholarship[] = [];

  // Track common roadblocks across all evaluated scholarships
  const bottleneckCounts: Record<string, { count: number; detail: string }> = {
    'Higher CGPA Needed': { count: 0, detail: 'Requires minimum CGPA >= 3.60' },
    'IELTS Score Requirement': { count: 0, detail: 'Requires IELTS >= 7.0' },
    'Degree Level Specialization': { count: 0, detail: 'Requires specific degree level (e.g., PhD or Bachelors)' },
    'Field of Study Restriction': { count: 0, detail: 'Restricted to specific academic disciplines' }
  };

  scholarships.forEach(sch => {
    // 1. Baseline Evaluation
    const baseMatch = calculateMatchScore(baselineStudentData, sch);
    const baseElig = checkEligibility(baselineStudentData, sch);
    baseScoreSum += baseMatch.score;
    if (baseElig.status === 'Eligible') baseEligibleCount++;
    else if (baseElig.status === 'Partially Eligible') basePartialCount++;

    // 2. Simulated Evaluation
    const simMatch = calculateMatchScore(simulatedStudentData, sch);
    const simElig = checkEligibility(simulatedStudentData, sch);
    simScoreSum += simMatch.score;
    if (simElig.status === 'Eligible') simEligibleCount++;
    else if (simElig.status === 'Partially Eligible') simPartialCount++;

    const scoreDelta = simMatch.score - baseMatch.score;
    if (scoreDelta > 0) scoreImprovedCount++;

    const isNowEligible = simElig.status === 'Eligible' && baseElig.status !== 'Eligible';
    const isNowPartial = simElig.status === 'Partially Eligible' && baseElig.status === 'Not Eligible';
    const scoreJumpSignificant = scoreDelta >= 10;

    // Check what was specifically unlocked
    const unlockedRequirements: string[] = [];
    if (!baseMatch.gpaMatch && simMatch.gpaMatch) {
      unlockedRequirements.push(`CGPA improved to ${simGpa.toFixed(2)}, clearing minimum required ${sch.minGpa.toFixed(2)}`);
    } else if (baseGpa < sch.minGpa && simGpa >= sch.minGpa) {
      unlockedRequirements.push(`CGPA improved to ${simGpa.toFixed(2)}, meeting threshold (${sch.minGpa.toFixed(2)})`);
    }

    if (!baseMatch.languageMatch && simMatch.languageMatch) {
      if (sch.minIelts && simIelts && simIelts >= sch.minIelts) {
        unlockedRequirements.push(`IELTS score improved to ${simIelts}, clearing minimum required ${sch.minIelts}`);
      } else if (sch.minToefl && simToefl && simToefl >= sch.minToefl) {
        unlockedRequirements.push(`TOEFL score improved to ${simToefl}, clearing minimum required ${sch.minToefl}`);
      }
    }

    if (!baseMatch.degreeMatch && simMatch.degreeMatch) {
      unlockedRequirements.push(`Target degree aligns with ${sch.degreeLevel}`);
    }

    if (!baseMatch.fieldMatch && simMatch.fieldMatch) {
      unlockedRequirements.push(`Field/skills align with ${sch.fieldOfStudy}`);
    }

    // Remaining bottlenecks under simulated parameters
    const remainingBottlenecks: string[] = [];
    if (!simMatch.gpaMatch) {
      remainingBottlenecks.push(`Minimum CGPA requirement: ${sch.minGpa.toFixed(2)} (Simulated: ${simGpa.toFixed(2)})`);
      if (sch.minGpa >= 3.6) bottleneckCounts['Higher CGPA Needed'].count++;
    }
    if (!simMatch.languageMatch) {
      remainingBottlenecks.push(`Language requirement: Min IELTS ${sch.minIelts || 'N/A'} or TOEFL ${sch.minToefl || 'N/A'}`);
      if (sch.minIelts && sch.minIelts >= 7.0) bottleneckCounts['IELTS Score Requirement'].count++;
    }
    if (!simMatch.degreeMatch) {
      remainingBottlenecks.push(`Degree target requires ${sch.degreeLevel}`);
      bottleneckCounts['Degree Level Specialization'].count++;
    }
    if (!simMatch.fieldMatch) {
      remainingBottlenecks.push(`Academic field restricted to ${sch.fieldOfStudy}`);
      bottleneckCounts['Field of Study Restriction'].count++;
    }

    if (isNowEligible || isNowPartial || (scoreJumpSignificant && simMatch.score >= 60)) {
      if (isNowEligible) newlyEligibleCount++;

      unlockedOpportunities.push({
        id: sch.id,
        title: sch.title,
        amount: sch.amount,
        fundingType: sch.fundingType,
        degreeLevel: sch.degreeLevel,
        fieldOfStudy: sch.fieldOfStudy,
        officialLink: sch.officialLink,
        university: sch.university ? {
          name: sch.university.name,
          city: sch.university.city,
          country: sch.university.country ? {
            name: sch.university.country.name,
            code: sch.university.country.code
          } : null
        } : null,
        provider: sch.provider ? {
          organizationName: sch.provider.organizationName
        } : null,
        deadlineInfo: parseDeadline(sch.applicationDeadline),
        baselineScore: baseMatch.score,
        simulatedScore: simMatch.score,
        scoreDelta,
        baselineStatus: baseElig.status,
        simulatedStatus: simElig.status,
        isNewlyEligible: isNowEligible,
        unlockedRequirements: unlockedRequirements.length > 0 ? unlockedRequirements : ['Enhanced academic criteria alignment'],
        remainingBottlenecks
      });
    }
  });

  // Sort unlocked by highest score improvement first
  unlockedOpportunities.sort((a, b) => b.scoreDelta - a.scoreDelta || b.simulatedScore - a.simulatedScore);

  const total = scholarships.length || 1;
  const baseAvg = Math.round(baseScoreSum / total);
  const simAvg = Math.round(simScoreSum / total);
  const avgDelta = simAvg - baseAvg;

  // Synthesize key takeaway message
  let keyTakeaway = '';
  if (newlyEligibleCount > 0) {
    keyTakeaway = `Your simulated profile unlocks ${newlyEligibleCount} brand-new scholarship opportunities and improves match compatibility for ${scoreImprovedCount} programs.`;
  } else if (scoreImprovedCount > 0) {
    keyTakeaway = `Your simulated profile boosts your match score across ${scoreImprovedCount} scholarships, with an average rating jump of +${avgDelta}%.`;
  } else {
    keyTakeaway = 'Adjust CGPA or language test scores to observe how higher credentials unblock competitive international scholarships.';
  }

  const topBottlenecks = Object.entries(bottleneckCounts)
    .filter(([_, data]) => data.count > 0)
    .map(([criterion, data]) => ({
      criterion,
      count: data.count,
      detail: data.detail
    }))
    .sort((a, b) => b.count - a.count);

  return {
    baseline: {
      gpa: baseGpa,
      ieltsScore: baseIelts,
      toeflScore: baseToefl,
      greScore: baseGre,
      fieldOfStudy: baseField,
      preferredDegree: baseDegree,
      eligibleCount: baseEligibleCount,
      partiallyEligibleCount: basePartialCount,
      averageScore: baseAvg
    },
    simulated: {
      gpa: simGpa,
      ieltsScore: simIelts,
      toeflScore: simToefl,
      greScore: simGre,
      fieldOfStudy: simField,
      preferredDegree: simDegree,
      eligibleCount: simEligibleCount,
      partiallyEligibleCount: simPartialCount,
      averageScore: simAvg
    },
    summary: {
      newlyEligibleCount,
      scoreImprovedCount,
      averageScoreDelta: avgDelta,
      keyTakeaway
    },
    unlockedOpportunities,
    topBottlenecks
  };
}
