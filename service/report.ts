/*---------------------------------------------------------------------------------------------
 *  Headless report generator.
 *
 *  Parses your local AI coding session logs and writes the same Markdown + JSON
 *  summary the VS Code "Export Summary" command produces — no VS Code required.
 *  Ideal for a scheduled (Task Scheduler) nightly report.
 *
 *  Run:  npx tsx service/report.ts [outputDir]
 *        (defaults to %USERPROFILE%\coach-reports)
 *--------------------------------------------------------------------------------------------*/

import * as fs from 'fs';
import * as path from 'path';
import { findLogsDirs, parseAllLogs } from '../src/core/parser';
import { Analyzer } from '../src/core/analyzer';
import {
  buildSummaryExportFromAnalyzer,
  getSummaryExportFilenames,
  renderSummaryJson,
  renderSummaryMarkdown,
} from '../src/core/summary-export';

const outDir =
  process.argv[2] ||
  path.join(process.env.USERPROFILE || process.env.HOME || '.', 'coach-reports');

const dirs = findLogsDirs();
if (dirs.length === 0) {
  console.error('No AI coding session log directories found.');
  process.exit(1);
}

console.log(`Parsing logs from ${dirs.length} director${dirs.length === 1 ? 'y' : 'ies'}...`);
const t0 = Date.now();
const result = parseAllLogs(dirs);
console.log(`Parsed ${result.sessions.length} sessions across ${result.workspaces.size} workspaces in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

const analyzer = new Analyzer(result.sessions, result.editLocIndex, result.workspaces);

const generatedAt = new Date();
const report = buildSummaryExportFromAnalyzer(analyzer, undefined, generatedAt);
const names = getSummaryExportFilenames(generatedAt);

fs.mkdirSync(outDir, { recursive: true });
const mdPath = path.join(outDir, names.markdown);
const jsonPath = path.join(outDir, names.json);
fs.writeFileSync(mdPath, renderSummaryMarkdown(report), 'utf8');
fs.writeFileSync(jsonPath, renderSummaryJson(report), 'utf8');

console.log(`Wrote:\n  ${mdPath}\n  ${jsonPath}`);
