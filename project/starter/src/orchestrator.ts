import path from 'path';
import { fileURLToPath } from 'url';
import { query } from '@anthropic-ai/claude-agent-sdk';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { ReviewReport, ReviewReportSchema } from './types/report-types.js';
import { mcpServersConfig } from './config/mcp.config.js';
import { orchestratorPrompt } from './prompts/index.js';
import { codeQualityAnalyzer, testCoverageAnalyzer, refactoringSuggester } from './agents/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "../..");
/**
 * Orchestrator configuration options
 */
export interface OrchestratorOptions {
  model?: string;
  maxTurns?: number;
}

/**
 * Main Code Review Orchestrator
 * Coordinates subagents to analyze pull requests and generate comprehensive reports
 */
export class Orchestrator {
  private model: string;
  private maxTurns: number;

  constructor(options: OrchestratorOptions = {}) {
    this.model = options.model || process.env.ANTHROPIC_MODEL || "sonnet";
    this.maxTurns = options.maxTurns || 15;
  }

  /**
   * Review a pull request using parallel subagent analysis
   * @param owner - Repository owner
   * @param repo - Repository name
   * @param prNumber - Pull request number
   * @returns Complete review report
   */
  async reviewPullRequest(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<ReviewReport> {
    console.log(`\nStarting Code Review Orchestrator for ${owner}/${repo} PR #${prNumber}...`);
    
    const systemPrompt = orchestratorPrompt({ owner, repo, prNumber });
    const jsonSchema = zodToJsonSchema(ReviewReportSchema as any, {
      target: "jsonSchema7",
    });
    // Run orchestrator agent loop
    for (let turn = 0; turn < this.maxTurns; turn++) {
      console.log(`\n--- Orchestrator Turn ${turn + 1} ---`);

      // Using the Claude Agent SDK query pattern or client messages create depending on architecture setup
      // Here we integrate with standard mcpServers configuration and subprocess management
      for await (const message of query({
        prompt: systemPrompt,
        options: {
          model: "sonnet", // Use standard model alias
          cwd: PROJECT_ROOT,
          settingSources: ["project"],
          mcpServers: mcpServersConfig,
          // Add stderr handler to log exact subprocess crash reason
          stderr: (data: string) => {
            console.error(`\n🚨 [CLAE_STDERR]: ${data}\n`);
          },
          agents: {
            'code-quality-analyzer': codeQualityAnalyzer,
            'test-coverage-analyzer': testCoverageAnalyzer,
            'refactoring-suggester': refactoringSuggester,
          },
          allowedTools: [
            'Task',
            'mcp__github__get_pull_request',
            'mcp__github__list_pull_request_files',
            'mcp__github__get_pull_request_diff',
            'mcp__eslint__*',
            'Read',
            'Grep',
            'Glob',
            'Skill',
          ],
          outputFormat: {
            type: 'json_schema',
            schema: jsonSchema,
          },
        },
      })) {

        // Capture structured or text review report output
        if (
          message.type === "result" &&
          message.subtype === "success" &&
          'structured_output' in message &&
          message.structured_output
        ) {
          const parseResult = ReviewReportSchema.safeParse(message.structured_output);
          if (parseResult.success) {
            return parseResult.data;
          } else {
            console.warn(`Warning: Structured output validation failed:`, parseResult.error.format());
          }
        }
      }
    }

    throw new Error(`Failed to generate comprehensive review report for PR #${prNumber}`);
  }
}