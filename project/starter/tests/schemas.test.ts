import { describe, it, expect } from 'vitest';
import { ZodError } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { ReviewReportSchema } from '../src/types/index.js';

describe('ReviewReportSchema Unit Tests', () => {
  describe('Valid Data Handling', () => {
    it('should successfully parse a fully valid review report object', () => {
      const validData = {
        pullRequest: {
          owner: 'octocat',
          repo: 'Hello-World',
          number: 1,
        },
        fileReviews: [
          {
            file: 'src/index.ts',
            codeQuality: {
              file: 'src/index.ts',
              overallScore: 85,
              issues: [
                {
                  line: 10,
                  severity: 'medium',
                  category: 'maintainability',
                  description: 'Consider using const instead of let',
                  message: 'Consider using const instead of let',
                  suggestion: 'Replace let with const',
                },
              ],
              summary: 'Good overall quality with minor improvements needed.',
            },
            testCoverage: {
              file: 'src/index.ts',
              hasTests: true,
              coverageEstimate: 92.5,
              testFiles: ['tests/index.test.ts'],
              untestedPaths: [],
              summary: 'Well tested.',
            },
            refactorings: {
              file: 'src/index.ts',
              suggestions: [
                {
                  type: 'extract-function',
                  location: 'main loop',
                  impact: 'low',
                  description: 'Extract main loop logic into helper function', // Added missing description
                  before: 'let x = 1;',
                  after: 'const x = 1;',
                  benefits: 'Better readability',
                },
              ],
              summary: 'Minor refactoring opportunities.',
            },
          },
        ],
        summary: {
          totalFiles: 1,
          overallScore: 88,
          criticalIssues: 0,
          criticalIssuesCount: 0,
          majorIssuesCount: 1,
          minorIssuesCount: 2,
          highPriorityTests: 0,
          refactoringOpportunities: 1,
          approvalRecommendation: 'APPROVE',
          executiveSummary: 'Code looks clean and meets standards.',
        },
        recommendations: [
          {
            category: 'general',
            priority: 'low',
            description: 'Merge after addressing minor style suggestions.',
            files: ['src/index.ts'], // Added missing files array
          },
        ],
        metadata: {
          analyzedAt: new Date().toISOString(),
          duration: 4500,
          modelUsed: 'claude-sonnet-4-5-20250929',
          totalDurationMs: 4500,
          tokensUsed: 1500,
          agentVersions: {},
        },
      };

      const result = ReviewReportSchema.parse(validData);
      expect(result).toBeDefined();
      expect(result.pullRequest.owner).toBe('octocat');
      expect(result.summary.overallScore).toBe(88);
    });
  });

  describe('Invalid Data Validation Errors', () => {
    it('should throw ZodError when required fields are missing', () => {
      const invalidData = {
        pullRequest: { owner: 'octocat' },
        fileReviews: [],
        summary: { overallScore: 90 },
        recommendations: [],
      };

      expect(() => ReviewReportSchema.parse(invalidData)).toThrow(ZodError);
    });

    it('should throw ZodError on incorrect data types', () => {
      const invalidData = {
        pullRequest: { owner: 123, repo: 'Hello-World', number: 'one' },
        fileReviews: [],
        summary: {
          totalFiles: 'one',
          overallScore: 'ninety',
          criticalIssues: 0,
          criticalIssuesCount: 0,
          majorIssuesCount: 0,
          minorIssuesCount: 0,
          highPriorityTests: 0,
          refactoringOpportunities: 0,
          approvalRecommendation: 'APPROVE',
          executiveSummary: 'Summary text',
        },
        recommendations: [],
        metadata: { analyzedAt: 'now', duration: 100, modelUsed: 'test', totalDurationMs: 100, tokensUsed: 10, agentVersions: {} },
      };

      expect(() => ReviewReportSchema.parse(invalidData)).toThrow(ZodError);
    });

    it('should throw ZodError when invalid enum/union values are provided', () => {
      const invalidData = {
        pullRequest: { owner: 'octocat', repo: 'Hello-World', number: 1 },
        fileReviews: [
          {
            file: 'src/index.ts',
            codeQuality: {
              file: 'src/index.ts',
              overallScore: 80,
              issues: [
                {
                  line: 5,
                  severity: 'super-critical',
                  category: 'maintainability',
                  description: 'Bad code',
                  message: 'Bad code',
                },
              ],
              summary: 'Summary',
            },
            testCoverage: {
              file: 'src/index.ts',
              hasTests: true,
              coverageEstimate: 100,
              testFiles: [],
              untestedPaths: [],
              summary: 'Summary',
            },
            refactorings: {
              file: 'src/index.ts',
              suggestions: [],
              summary: 'Summary',
            },
          },
        ],
        summary: {
          totalFiles: 1,
          overallScore: 80,
          criticalIssues: 0,
          criticalIssuesCount: 0,
          majorIssuesCount: 0,
          minorIssuesCount: 1,
          highPriorityTests: 0,
          refactoringOpportunities: 0,
          approvalRecommendation: 'MAYBE',
          executiveSummary: 'Summary',
        },
        recommendations: [],
        metadata: { analyzedAt: 'now', duration: 100, modelUsed: 'test', totalDurationMs: 100, tokensUsed: 10, agentVersions: {} },
      };

      expect(() => ReviewReportSchema.parse(invalidData)).toThrow(ZodError);
    });
  });

  describe('Edge Cases', () => {
    it('should handle boundary score values (0 and 100) correctly', () => {
      const minScoreData = {
        pullRequest: { owner: 'test', repo: 'test', number: 1 },
        fileReviews: [],
        summary: {
          totalFiles: 0,
          overallScore: 0,
          criticalIssues: 5,
          criticalIssuesCount: 5,
          majorIssuesCount: 5,
          minorIssuesCount: 5,
          highPriorityTests: 0,
          refactoringOpportunities: 0,
          approvalRecommendation: 'REJECT',
          executiveSummary: 'Terrible code',
        },
        recommendations: [],
        metadata: { analyzedAt: 'now', duration: 100, modelUsed: 'test', totalDurationMs: 100, tokensUsed: 10, agentVersions: {} },
      };

      const maxScoreData = {
        ...minScoreData,
        summary: {
          ...minScoreData.summary,
          overallScore: 100,
          criticalIssues: 0,
          criticalIssuesCount: 0,
          approvalRecommendation: 'APPROVE',
          executiveSummary: 'Flawless code',
        },
      };

      expect(ReviewReportSchema.parse(minScoreData).summary.overallScore).toBe(0);
      expect(ReviewReportSchema.parse(maxScoreData).summary.overallScore).toBe(100);
    });

    it('should handle empty file reviews array successfully', () => {
      const emptyReviewsData = {
        pullRequest: { owner: 'test', repo: 'test', number: 1 },
        fileReviews: [],
        summary: {
          totalFiles: 0,
          overallScore: 100,
          criticalIssues: 0,
          criticalIssuesCount: 0,
          majorIssuesCount: 0,
          minorIssuesCount: 0,
          highPriorityTests: 0,
          refactoringOpportunities: 0,
          approvalRecommendation: 'APPROVE',
          executiveSummary: 'Empty PR',
        },
        recommendations: [],
        metadata: { analyzedAt: 'now', duration: 100, modelUsed: 'test', totalDurationMs: 100, tokensUsed: 10, agentVersions: {} },
      };

      const result = ReviewReportSchema.parse(emptyReviewsData);
      expect(result.fileReviews).toHaveLength(0);
    });
  });

  describe('JSON Schema Export', () => {
    it('should produce a valid JSON schema using zod-to-json-schema', () => {
      const jsonSchema = zodToJsonSchema(ReviewReportSchema as unknown as any, {
        target: 'jsonSchema7',
      });

      expect(jsonSchema).toBeDefined();
      expect(typeof jsonSchema).toBe('object');
      expect(jsonSchema).toHaveProperty('$schema');
    });
  });
});