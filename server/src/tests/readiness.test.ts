import { describe, it, expect } from 'vitest';
import { calculateReadiness } from '../services/readinessService.js';

describe('Application Readiness System', () => {
  it('detects missing documents and computes readiness score accordingly', () => {
    const requiredDocs = ['TRANSCRIPT', 'CV', 'SOP', 'LOR'];
    const uploadedDocs = ['TRANSCRIPT', 'CV']; // Missing SOP and LOR
    const futureDeadline = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000);

    const result = calculateReadiness(
      90, // 90% profile
      true, // eligible
      requiredDocs,
      uploadedDocs,
      futureDeadline
    );

    expect(result.missingDocuments).toEqual(['SOP', 'LOR']);
    expect(result.uploadedDocuments).toEqual(['TRANSCRIPT', 'CV']);
    expect(result.score).toBeGreaterThan(60);
    expect(result.score).toBeLessThan(90);
  });

  it('awards 100% readiness when all criteria and documents are ready', () => {
    const requiredDocs = ['TRANSCRIPT', 'CV', 'SOP', 'LOR'];
    const uploadedDocs = ['TRANSCRIPT', 'CV', 'SOP', 'LOR'];
    const futureDeadline = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000);

    const result = calculateReadiness(
      100,
      true,
      requiredDocs,
      uploadedDocs,
      futureDeadline
    );

    expect(result.score).toBe(100);
    expect(result.level).toBe('High');
    expect(result.missingDocuments.length).toBe(0);
  });
});
