import {specialUsers} from './specialUsers';

// Each worker logs in with four accounts of its own: userForLogin, secondUser, thirdUser and
// fourthUser. They come from the logins in TestData/PlaywrightProjectsData.json, without the
// accounts that tests use by name (specialUsers.ts), so a worker never gets one of those.

const ACCOUNTS_PER_WORKER = 4;

const logins: Array<string> = require('../TestData/PlaywrightProjectsData.json').users.logins;
const reserved = new Set(Object.values(specialUsers).map((value) => value.split('@')[0]));
const pool = logins.filter((login) => !reserved.has(login));

// The most workers that can run at once, each with its own accounts.
export const MAX_WORKERS = Math.floor(pool.length / ACCOUNTS_PER_WORKER);

// parallelIndex is unique among the workers running at the same time, across all browser
// projects, so two running workers never share an account.
export function workerAccounts(parallelIndex: number): Array<string> {
  if (parallelIndex >= MAX_WORKERS) {
    throw new Error(
      `Worker ${parallelIndex + 1} has no test accounts left: ${pool.length} accounts allow ` +
      `${MAX_WORKERS} workers. Run with --workers=${MAX_WORKERS} or fewer.`,
    );
  }
  const first = parallelIndex * ACCOUNTS_PER_WORKER;
  return pool.slice(first, first + ACCOUNTS_PER_WORKER);
}
