import projectsData from '../TestData/PlaywrightProjectsData.json';
import type {Account, Accounts} from './fixtures';
import {specialUsers} from './specialUsers';

// Each worker logs in with three accounts of its own: accounts.user, second and third. They come
// from the logins in TestData/PlaywrightProjectsData.json, without the accounts that tests use
// by name (specialUsers.ts), so a worker never gets one of those.

const ACCOUNTS_PER_WORKER = 3;

const logins: Array<string> = projectsData.users.logins;
const reserved = new Set(Object.values(specialUsers).map((value) => value.split('@')[0]));
const pool = logins.filter((login) => !reserved.has(login));

// The most workers that can run at once, each with its own accounts.
export const MAX_WORKERS = Math.floor(pool.length / ACCOUNTS_PER_WORKER);

// The logins (without the domain) of the worker with this parallel index. parallelIndex is
// unique among the workers running at the same time, across all browser projects, so two running
// workers never share an account.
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

// The accounts of the worker with this parallel index, in the given mail domain.
export function accountsForWorker(parallelIndex: number, domain: string): Accounts {
  const [user, second, third] = workerAccounts(parallelIndex);
  const account = (login: string): Account => ({login: `${login}@${domain}`, password: projectsData.users.password});
  return {user: account(user), second: account(second), third: account(third)};
}
