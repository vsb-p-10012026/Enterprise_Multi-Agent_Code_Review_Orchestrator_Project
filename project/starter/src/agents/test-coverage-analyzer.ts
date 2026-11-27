import { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { testCoveragePrompt } from '../prompts/test-coverage-analyzer.prompt.js';

export const testCoverageAnalyzer: AgentDefinition = {
  description: 'Evaluates test suite completeness, identifies untested edge cases or branches by comparing source and test files, and suggests specific, actionable test cases.',
  model: 'inherit',
  prompt: testCoveragePrompt,
  tools: [
    'readFile',
    'searchFiles',
    'listDirectory',
    'Skill',
  ],
};