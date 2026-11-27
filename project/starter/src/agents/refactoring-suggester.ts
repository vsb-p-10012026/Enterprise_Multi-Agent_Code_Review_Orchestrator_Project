import { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { refactoringPrompt } from '../prompts/refactoring-suggester.prompt.js';

export const refactoringSuggester: AgentDefinition = {
  description: 'Identifies opportunities to modernize code patterns, improve architectural design, eliminate technical debt, and enhance code clarity without altering behavior.',
  model: 'inherit',
  prompt: refactoringPrompt,
  tools: [
    'readFile',
    'searchFiles',
    'Skill',
  ],
};