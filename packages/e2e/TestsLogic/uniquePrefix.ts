import type {TestInfo} from '@playwright/test';

// A prefix unique to one run of one test: the test id from its title (ATC02-06-07) without
// dashes, followed by the time in milliseconds, e.g. 0206071796996158289. For names that must
// not clash between runs and parallel tests: domains, accounts, lists.
export function uniquePrefix(testInfo: TestInfo): string {
  const testId = /\d{2}-\d{2}-\d{2}/.exec(testInfo.title)?.[0] ?? '';
  return testId.replaceAll('-', '') + Date.now();
}
