import {closeSync, openSync, readdirSync, readFileSync, rmSync, unlinkSync, writeSync} from 'fs';
import type {FullConfig} from '@playwright/test';
import {tmpdir} from 'os';
import path from 'path';

// Two runs at once fail each other's tests: their workers log in with the same accounts (testAccounts.ts), the
// locks of playwright.config.ts only order the tests of one run, many tests change settings of the whole server,
// and a run empties test-results/ as it starts, deleting the traces the other run is writing. So a run takes this
// lock before its first test, and a second run stops at once with a message instead of ~30 failed tests.
// The lock holds the process id of the run; a lock left by a run that no longer exists (killed, crashed) is taken
// over. It is one lock for the machine: the local k3d server is shared by every checkout.
const LOCK_FILE = path.join(tmpdir(), 'carbonio-admin-console-e2e.lock');

type LockOwner = {pid: number; startedAt: string; cwd: string};

function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // EPERM: the process exists but belongs to another user.
    return (error as NodeJS.ErrnoException).code === 'EPERM';
  }
}

function readOwner(): LockOwner | undefined {
  try {
    return JSON.parse(readFileSync(LOCK_FILE, 'utf8')) as LockOwner;
  } catch {
    // Missing, or left half-written by a run that was killed while writing it.
    return undefined;
  }
}

function tryCreateLock(owner: LockOwner): boolean {
  try {
    const fd = openSync(LOCK_FILE, 'wx');
    writeSync(fd, JSON.stringify(owner));
    closeSync(fd);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      return false;
    }
    throw error;
  }
}

function releaseLock() {
  if (readOwner()?.pid === process.pid) {
    unlinkSync(LOCK_FILE);
  }
}

// Deletes the output folders of earlier runs (test-results/run-*): with the lock held, none is in use.
function deleteEarlierRunOutputs(config: FullConfig) {
  const outputDir = config.projects[0]?.outputDir;
  if (!outputDir) {
    return;
  }
  const parent = path.dirname(outputDir);
  let entries: Array<string> = [];
  try {
    entries = readdirSync(parent);
  } catch {
    return;
  }
  for (const entry of entries) {
    const folder = path.join(parent, entry);
    if (entry.startsWith('run-') && folder !== outputDir) {
      rmSync(folder, {recursive: true, force: true});
    }
  }
}

// Playwright's globalSetup: runs once in the runner process before the first test; the function it returns runs
// after the last one.
export default function acquireRunLock(config: FullConfig): () => void {
  const owner: LockOwner = {pid: process.pid, startedAt: new Date().toISOString(), cwd: process.cwd()};
  if (!tryCreateLock(owner)) {
    const current = readOwner();
    if (current && isRunning(current.pid)) {
      throw new Error(
        `Another e2e run is in progress (process ${current.pid}, started ${current.startedAt} in ${current.cwd}). ` +
          'Two runs at once share the test accounts and the server settings and fail each other\'s tests: wait ' +
          `for it to finish or stop it. If no run is in progress, delete ${LOCK_FILE}.`,
      );
    }
    // The run that held the lock is gone (another run may be removing it too).
    rmSync(LOCK_FILE, {force: true});
    if (!tryCreateLock(owner)) {
      throw new Error(`Another e2e run took the lock ${LOCK_FILE} at the same moment; run again once it is over.`);
    }
  }
  deleteEarlierRunOutputs(config);
  return releaseLock;
}
