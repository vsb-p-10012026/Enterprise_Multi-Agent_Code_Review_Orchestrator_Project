import { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { codeQualityPrompt } from '../prompts/code-quality-analyzer.prompt.js';

export const codeQualityAnalyzer: AgentDefinition = {
  description: 'Analyzes codebases for security vulnerabilities, performance bottlenecks, code style issues, and maintainability concerns using static analysis and specialized skills.',
  model: 'inherit',
  prompt: codeQualityPrompt,
  tools: [
    'readFile',
    'searchFiles',
    'eslint',
    'skill',
  ],
};