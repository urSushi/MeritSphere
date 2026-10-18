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

export function checkEligibility(
  student: {
    gpa: number;
    educationLevel: string;
    fieldOfStudy: string;
    preferredDegree: string;
    ieltsScore?: number | null;
    toeflScore?: number | null;
  },
  scholarship: {
    minGpa: number;
    degreeLevel: string;
    fieldOfStudy: string;
    minIelts?: number | null;
    minToefl?: number | null;
  }
): EligibilityResult {
  const matchedCriteria: string[] = [];
  const missingCriteria: string[] = [];

  // 1. GPA check
  const gpaPassed = student.gpa >= scholarship.minGpa;
  if (gpaPassed) {
    matchedCriteria.push(`GPA ${student.gpa.toFixed(2)} meets minimum required ${scholarship.minGpa.toFixed(2)}`);
  } else {
    missingCriteria.push(`GPA ${student.gpa.toFixed(2)} is below minimum required ${scholarship.minGpa.toFixed(2)}`);
  }

  // 2. Degree level check
  const stuDeg = (student.preferredDegree || '').toLowerCase();
  const schDeg = (scholarship.degreeLevel || '').toLowerCase();
  const degreePassed = schDeg === 'all' || schDeg.includes(stuDeg) || stuDeg.includes(schDeg);
  if (degreePassed) {
    matchedCriteria.push(`Degree target matches ${scholarship.degreeLevel}`);
  } else {
    missingCriteria.push(`Degree target must be ${scholarship.degreeLevel}`);
  }

  // 3. Field of Study check
  const stuField = (student.fieldOfStudy || '').toLowerCase();
  const schField = (scholarship.fieldOfStudy || '').toLowerCase();
  const fieldPassed = schField === 'all fields' || schField.includes(stuField) || stuField.includes(schField);
  if (fieldPassed) {
    matchedCriteria.push(`Academic field matches (${scholarship.fieldOfStudy})`);
  } else {
    missingCriteria.push(`Program requires background in ${scholarship.fieldOfStudy}`);
  }

  // 4. Language proficiency check
  let languagePassed = true;
  if (scholarship.minIelts || scholarship.minToefl) {
    const hasIelts = student.ieltsScore && scholarship.minIelts && student.ieltsScore >= scholarship.minIelts;
    const hasToefl = student.toeflScore && scholarship.minToefl && student.toeflScore >= scholarship.minToefl;
    if (hasIelts || hasToefl) {
      matchedCriteria.push(
        hasIelts
          ? `IELTS ${student.ieltsScore} meets minimum ${scholarship.minIelts}`
          : `TOEFL ${student.toeflScore} meets minimum ${scholarship.minToefl}`
      );
    } else {
      languagePassed = false;
      missingCriteria.push(`Language test score required (Min IELTS: ${scholarship.minIelts || 'N/A'}, TOEFL: ${scholarship.minToefl || 'N/A'})`);
    }
  } else {
    matchedCriteria.push('No mandatory English test cut-off');
  }

  // Calculate percentage & status
  let totalCriteria = 4;
  let passedCount = (gpaPassed ? 1 : 0) + (degreePassed ? 1 : 0) + (fieldPassed ? 1 : 0) + (languagePassed ? 1 : 0);
  const percentage = Math.round((passedCount / totalCriteria) * 100);

  let status: 'Eligible' | 'Partially Eligible' | 'Not Eligible';
  if (gpaPassed && degreePassed && fieldPassed && languagePassed) {
    status = 'Eligible';
  } else if (!gpaPassed || !degreePassed) {
    status = 'Not Eligible';
  } else {
    status = 'Partially Eligible';
  }

  return {
    status,
    percentage,
    matchedCriteria,
    missingCriteria,
    breakdown: {
      gpaPassed,
      degreePassed,
      languagePassed,
      fieldPassed
    }
  };
}
