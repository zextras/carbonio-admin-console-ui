import type {TestInfo} from '@playwright/test';

// A prefix unique to one run of one test: the test id from its title (ATC02-06-07) without
// dashes, the time in milliseconds and the worker's parallel index, e.g. 0206071796996158289w3.
// For names that must not clash between runs and parallel tests: domains, accounts, lists.
// The parallel index tells apart tests started in the same millisecond: it is unique among the
// workers running at the same time, across browser projects and --repeat-each copies.
export function uniquePrefix(testInfo: TestInfo): string {
  const testId = /\d{2}-\d{2}-\d{2}/.exec(testInfo.title)?.[0] ?? '';
  return `${testId.replaceAll('-', '')}${Date.now()}w${testInfo.parallelIndex}`;
}
