export interface MatchResult {
  score: number; // 0 - 100
  percentage: number;
  reasons: string[];
  fieldMatch: boolean;
  gpaMatch: boolean;
  degreeMatch: boolean;
  countryMatch: boolean;
  languageMatch: boolean;
}

export interface StudentProfileData {
  gpa: number;
  fieldOfStudy: string;
  preferredDegree: string;
  educationLevel: string;
  preferredCountry: string;
  ieltsScore?: number | null;
  toeflScore?: number | null;
  skills?: string | null;
}

export interface ScholarshipData {
  minGpa: number;
  fieldOfStudy: string;
  degreeLevel: string;
  minIelts?: number | null;
  minToefl?: number | null;
  eligibleCountries: string;
  university?: {
    country?: {
      name: string;
      code: string;
    } | null;
  } | null;
}

export function calculateMatchScore(student: StudentProfileData, scholarship: ScholarshipData): MatchResult {
  let score = 0;
  const reasons: string[] = [];

  // 1. Degree level match (25 points)
  let degreeMatch = false;
  const studentDeg = (student.preferredDegree || '').toLowerCase();
  const schDeg = (scholarship.degreeLevel || '').toLowerCase();
  if (schDeg === 'all' || schDeg.includes(studentDeg) || studentDeg.includes(schDeg)) {
    score += 25;
    degreeMatch = true;
    reasons.push(`Degree level aligns with your target (${scholarship.degreeLevel})`);
  } else {
    reasons.push(`Degree level mismatch: requires ${scholarship.degreeLevel}`);
  }

  // 2. Field of study match (25 points)
  let fieldMatch = false;
  const schField = (scholarship.fieldOfStudy || '').toLowerCase();
  const stuField = (student.fieldOfStudy || '').toLowerCase();
  if (schField === 'all fields' || schField.includes(stuField) || stuField.includes(schField)) {
    score += 25;
    fieldMatch = true;
    reasons.push(`Field of study corresponds to ${student.fieldOfStudy}`);
  } else {
    // Check skills overlap
    const skills = (student.skills || '').toLowerCase().split(',').map(s => s.trim());
    const matchedSkill = skills.find(s => s && schField.includes(s));
    if (matchedSkill) {
      score += 15;
      fieldMatch = true;
      reasons.push(`Skill match with ${matchedSkill}`);
    }
  }

  // 3. GPA qualification (20 points)
  let gpaMatch = false;
  if (student.gpa >= scholarship.minGpa) {
    score += 20;
    gpaMatch = true;
    reasons.push(`CGPA (${student.gpa.toFixed(2)}) surpasses minimum required (${scholarship.minGpa.toFixed(2)})`);
  } else {
    const diff = scholarship.minGpa - student.gpa;
    if (diff <= 0.2) {
      score += 8;
      reasons.push(`CGPA (${student.gpa.toFixed(2)}) close to requirement (${scholarship.minGpa.toFixed(2)})`);
    } else {
      reasons.push(`CGPA (${student.gpa.toFixed(2)}) below required threshold (${scholarship.minGpa.toFixed(2)})`);
    }
  }

  // 4. Country / Destination Preference (15 points)
  let countryMatch = false;
  const schCountry = scholarship.university?.country?.name?.toLowerCase() || '';
  const stuCountries = (student.preferredCountry || '').toLowerCase();
  if (schCountry && stuCountries.includes(schCountry)) {
    score += 15;
    countryMatch = true;
    reasons.push(`Country (${scholarship.university?.country?.name}) is in your preferred study list`);
  } else if (!schCountry || scholarship.eligibleCountries.toLowerCase().includes('all')) {
    score += 10;
    countryMatch = true;
    reasons.push(`Open to international / global applicants`);
  }

  // 5. Language Proficiency (15 points)
  let languageMatch = false;
  if (!scholarship.minIelts && !scholarship.minToefl) {
    score += 15;
    languageMatch = true;
    reasons.push(`No mandatory standardized language threshold`);
  } else {
    let passed = false;
    if (scholarship.minIelts && student.ieltsScore && student.ieltsScore >= scholarship.minIelts) {
      passed = true;
      reasons.push(`IELTS score (${student.ieltsScore}) meets required ${scholarship.minIelts}`);
    } else if (scholarship.minToefl && student.toeflScore && student.toeflScore >= scholarship.minToefl) {
      passed = true;
      reasons.push(`TOEFL score (${student.toeflScore}) meets required ${scholarship.minToefl}`);
    }
    if (passed) {
      score += 15;
      languageMatch = true;
    } else {
      reasons.push(`Language test score update required (Min IELTS: ${scholarship.minIelts || 'N/A'}, TOEFL: ${scholarship.minToefl || 'N/A'})`);
    }
  }

  const normalized = Math.min(100, Math.max(0, score));

  return {
    score: normalized,
    percentage: normalized,
    reasons,
    fieldMatch,
    gpaMatch,
    degreeMatch,
    countryMatch,
    languageMatch
  };
}
