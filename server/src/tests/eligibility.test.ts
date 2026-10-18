import { describe, it, expect } from 'vitest';
import { checkEligibility } from '../services/eligibilityService.js';

describe('Eligibility Checker Engine', () => {
  it('returns Eligible when student meets all criteria', () => {
    const student = {
      gpa: 3.75,
      educationLevel: 'Undergraduate',
      fieldOfStudy: 'Computer Science',
      preferredDegree: 'Masters',
      ieltsScore: 7.5
    };

    const scholarship = {
      minGpa: 3.2,
      degreeLevel: 'Masters',
      fieldOfStudy: 'Computer Science',
      minIelts: 6.5
    };

    const result = checkEligibility(student, scholarship);
    expect(result.status).toBe('Eligible');
    expect(result.percentage).toBe(100);
    expect(result.missingCriteria.length).toBe(0);
  });

  it('returns Not Eligible when student GPA is below minimum threshold', () => {
    const student = {
      gpa: 2.80,
      educationLevel: 'Undergraduate',
      fieldOfStudy: 'Computer Science',
      preferredDegree: 'Masters',
      ieltsScore: 7.5
    };

    const scholarship = {
      minGpa: 3.50,
      degreeLevel: 'Masters',
      fieldOfStudy: 'Computer Science'
    };

    const result = checkEligibility(student, scholarship);
    expect(result.status).toBe('Not Eligible');
    expect(result.breakdown.gpaPassed).toBe(false);
    expect(result.missingCriteria.some(c => c.includes('GPA'))).toBe(true);
  });
});
