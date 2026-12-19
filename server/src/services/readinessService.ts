export interface ChecklistItem {
  id: string;
  label: string;
  isComplete: boolean;
  isMandatory: boolean;
  type: 'PROFILE' | 'DOCUMENT' | 'ELIGIBILITY' | 'DEADLINE';
  detail?: string;
}

export interface ReadinessResult {
  score: number; // 0 - 100
  level: 'High' | 'Medium' | 'Low';
  items: ChecklistItem[];
  missingDocuments: string[];
  uploadedDocuments: string[];
}

export function calculateReadiness(
  profileCompleteness: number,
  eligibilityPassed: boolean,
  requiredDocCodes: string[], // e.g. ["TRANSCRIPT", "CV", "SOP", "LOR"]
  userUploadedDocCodes: string[],
  deadlineDate: Date
): ReadinessResult {
  const items: ChecklistItem[] = [];
  const missingDocuments: string[] = [];
  const uploadedDocuments: string[] = [];

  // 1. Profile item
  const profileDone = profileCompleteness >= 80;
  items.push({
    id: 'profile',
    label: 'Complete Academic Profile',
    isComplete: profileDone,
    isMandatory: true,
    type: 'PROFILE',
    detail: `${profileCompleteness}% complete`
  });

  // 2. Eligibility item
  items.push({
    id: 'eligibility',
    label: 'Academic Eligibility Criteria',
    isComplete: eligibilityPassed,
    isMandatory: true,
    type: 'ELIGIBILITY',
    detail: eligibilityPassed ? 'All core academic prerequisites met' : 'Unmet GPA or degree prerequisite'
  });

  // 3. Document items
  const docLabels: Record<string, string> = {
    TRANSCRIPT: 'Official Academic Transcript',
    CV: 'Academic CV / Resume',
    SOP: 'Statement of Purpose / Motivation Letter',
    LOR: 'Letters of Recommendation',
    LANGUAGE_TEST: 'English Language Scorecard (IELTS / TOEFL)',
    PASSPORT: 'Valid Passport / ID'
  };

  let docsUploadedCount = 0;
  requiredDocCodes.forEach(code => {
    const isPresent = userUploadedDocCodes.includes(code);
    if (isPresent) {
      docsUploadedCount++;
      uploadedDocuments.push(code);
    } else {
      missingDocuments.push(code);
    }

    items.push({
      id: `doc_${code}`,
      label: docLabels[code] || `${code} Document`,
      isComplete: isPresent,
      isMandatory: true,
      type: 'DOCUMENT',
      detail: isPresent ? 'Ready in Document Vault' : 'Missing from Vault'
    });
  });

  // 4. Deadline item
  const now = new Date();
  const dDate = new Date(deadlineDate);
  const diffDays = Math.ceil((dDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const deadlineNotExpired = diffDays > 0;
  items.push({
    id: 'deadline',
    label: 'Application Window Open',
    isComplete: deadlineNotExpired,
    isMandatory: true,
    type: 'DEADLINE',
    detail: diffDays > 0 ? `${diffDays} days remaining` : 'Deadline expired'
  });

  // Score Calculation:
  // Profile: up to 25 pts
  const profileScore = (Math.min(profileCompleteness, 100) / 100) * 25;
  // Eligibility: 25 pts
  const eligibilityScore = eligibilityPassed ? 25 : 10;
  // Documents: 40 pts
  const docScore = requiredDocCodes.length > 0 ? (docsUploadedCount / requiredDocCodes.length) * 40 : 40;
  // Deadline: 10 pts
  const deadlineScore = deadlineNotExpired ? 10 : 0;

  const totalScore = Math.round(profileScore + eligibilityScore + docScore + deadlineScore);
  const score = Math.min(100, Math.max(0, totalScore));

  let level: 'High' | 'Medium' | 'Low' = 'Low';
  if (score >= 80) level = 'High';
  else if (score >= 50) level = 'Medium';

  return {
    score,
    level,
    items,
    missingDocuments,
    uploadedDocuments
  };
}
