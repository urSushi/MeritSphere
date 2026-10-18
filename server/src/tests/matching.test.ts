import { describe, it, expect } from 'vitest';
import { calculateMatchScore } from '../services/matchingService.js';

describe('Matching Service Algorithm', () => {
  const mockStudent = {
    gpa: 3.85,
    fieldOfStudy: 'Computer Science',
    preferredDegree: 'Masters',
    educationLevel: 'Undergraduate',
    preferredCountry: 'Germany, United States',
    ieltsScore: 7.5,
    toeflScore: 105,
    skills: 'Python, React, AI, Machine Learning'
  };

  it('computes high match (>80%) for compatible master program in Germany with CS field', () => {
    const mockScholarship = {
      minGpa: 3.3,
      fieldOfStudy: 'Computer Science',
      degreeLevel: 'Masters',
      minIelts: 6.5,
      eligibleCountries: 'All Countries',
      university: {
        country: {
          name: 'Germany',
          code: 'DE'
        }
      }
    };

    const result = calculateMatchScore(mockStudent, mockScholarship);
    expect(result.score).toBeGreaterThanOrEqual(85);
    expect(result.gpaMatch).toBe(true);
    expect(result.degreeMatch).toBe(true);
    expect(result.fieldMatch).toBe(true);
    expect(result.countryMatch).toBe(true);
    expect(result.languageMatch).toBe(true);
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it('penalizes score when degree level does not match', () => {
    const mockScholarship = {
      minGpa: 3.3,
      fieldOfStudy: 'Computer Science',
      degreeLevel: 'PhD',
      minIelts: 6.5,
      eligibleCountries: 'All Countries',
      university: {
        country: {
          name: 'Germany',
          code: 'DE'
        }
      }
    };

    const result = calculateMatchScore(mockStudent, mockScholarship);
    expect(result.degreeMatch).toBe(false);
    expect(result.score).toBeLessThan(85);
  });
});
