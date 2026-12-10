import { describe, expect, it } from 'vitest';

import { isPartialAnalysis } from '@/components/map/truncation-notice';
import { type RepoStats } from '@/types/ditto';

const stats = (overrides: Partial<RepoStats> = {}): RepoStats => ({
  functions: 2654,
  files: 120,
  modules: 18,
  semanticDuplicateClusters: 4,
  behavioralConflicts: 1,
  nearDuplicates: 2,
  reusableUtilities: 3,
  suspectedReinvented: 5,
  linesRemovable: 140,
  callSitesUnifiable: 9,
  healthScore: 82,
  functionsAnalyzed: 2654,
  functionsTotal: 2654,
  ...overrides,
});

describe('isPartialAnalysis', () => {
  it('returns true when functionsAnalyzed is below functionsTotal and both are positive', () => {
    expect(isPartialAnalysis(stats({ functionsAnalyzed: 500, functionsTotal: 2654 }))).toBe(true);
  });

  it('returns false when functionsAnalyzed equals functionsTotal', () => {
    expect(isPartialAnalysis(stats({ functionsAnalyzed: 2654, functionsTotal: 2654 }))).toBe(false);
  });

  it('returns false for the 0/0 legacy case', () => {
    expect(isPartialAnalysis(stats({ functionsAnalyzed: 0, functionsTotal: 0 }))).toBe(false);
  });

  it('returns false when functionsTotal is zero and functionsAnalyzed is non-zero', () => {
    expect(isPartialAnalysis(stats({ functionsAnalyzed: 100, functionsTotal: 0 }))).toBe(false);
  });

  it('returns false when functionsAnalyzed is zero and functionsTotal is positive', () => {
    expect(isPartialAnalysis(stats({ functionsAnalyzed: 0, functionsTotal: 2654 }))).toBe(false);
  });

  it('returns false when either count is negative', () => {
    // !(-1 > 0) is true, so the guard takes the early return
    expect(isPartialAnalysis(stats({ functionsAnalyzed: -1, functionsTotal: 2654 }))).toBe(false);
    expect(isPartialAnalysis(stats({ functionsAnalyzed: 100, functionsTotal: -1 }))).toBe(false);
  });

  it('returns false when functionsAnalyzed exceeds functionsTotal', () => {
    expect(isPartialAnalysis(stats({ functionsAnalyzed: 3000, functionsTotal: 2654 }))).toBe(false);
  });
});
