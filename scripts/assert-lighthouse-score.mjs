#!/usr/bin/env node

import { readFile } from 'node:fs/promises';

const [reportPath, device = 'unknown', thresholdArg = '70'] = process.argv.slice(2);
if (!reportPath) {
  console.error('Usage: node scripts/assert-lighthouse-score.mjs <report.json> <device> [minimum-performance-score]');
  process.exit(2);
}

const threshold = Number(thresholdArg);
if (!Number.isFinite(threshold) || threshold < 0 || threshold > 100) {
  throw new Error('Performance threshold must be between 0 and 100');
}

const report = JSON.parse(await readFile(reportPath, 'utf8'));
const categories = report.categories ?? {};
const score = (name) => {
  const value = categories[name]?.score;
  return typeof value === 'number' ? Math.round(value * 100) : null;
};

const results = {
  device,
  performance: score('performance'),
  accessibility: score('accessibility'),
  bestPractices: score('best-practices'),
  seo: score('seo'),
  url: report.finalDisplayedUrl ?? report.finalUrl ?? 'unknown',
};

console.log('Lighthouse scores: ' + JSON.stringify(results));

if (results.performance === null) {
  throw new Error('Lighthouse report does not contain a performance score');
}
if (results.performance < threshold) {
  throw new Error(
    'Lighthouse ' + device + ' performance score ' + results.performance +
    ' is below the required threshold ' + threshold,
  );
}

const qualityThresholds = [
  { category: 'accessibility', minimum: 90 },
  { category: 'bestPractices', minimum: 90 },
  { category: 'seo', minimum: 95 },
];

for (const { category, minimum } of qualityThresholds) {
  const value = results[category];
  if (value === null) {
    throw new Error('Lighthouse report is missing the ' + category + ' score');
  }
  if (value < minimum) {
    throw new Error(
      'Lighthouse ' + device + ' ' + category + ' score ' + value +
      ' is below the required threshold ' + minimum,
    );
  }
}
