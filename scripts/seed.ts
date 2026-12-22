/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

// `pnpm seed [args]` runs `pnpm seed [args]` of the carbonio-admin-seeder checkout, found in
// CARBONIO_ADMIN_SEEDER_DIR, then next to this repository. Installs its dependencies first if
// it has none. The environment (SEEDER_* passwords, KUBECTL, ...) is passed through unchanged.
import { spawnSync } from 'child_process';
import { existsSync } from 'fs';
import { join, resolve } from 'path';

import { colorLog, getWorkspaceRoot } from './utils';

const SEEDER_REPO_URL = 'https://github.com/zextras/carbonio-admin-seeder.git';

function findSeederDir(workspaceRoot: string, env: NodeJS.ProcessEnv): string {
  return resolve(
    env.CARBONIO_ADMIN_SEEDER_DIR ?? join(workspaceRoot, '..', 'carbonio-admin-seeder'),
  );
}

function isSeederCheckout(dir: string): boolean {
  return existsSync(join(dir, 'package.json')) && existsSync(join(dir, 'src', 'seed-cli.ts'));
}

function runPnpm(args: ReadonlyArray<string>, cwd: string): number {
  const result = spawnSync('pnpm', args, { cwd, stdio: 'inherit' });
  if (result.error) {
    console.error(`seed: pnpm could not be started: ${result.error.message}`);
    return 1;
  }
  return result.status ?? 1;
}

function installSeeder(dir: string): number {
  colorLog(`seed: installing the seeder dependencies in ${dir}`, 'blue');
  return runPnpm(['install'], dir);
}

function seed(args: ReadonlyArray<string>, env: NodeJS.ProcessEnv): number {
  const dir = findSeederDir(getWorkspaceRoot(), env);
  if (!isSeederCheckout(dir)) {
    console.error(
      [
        `seed: no carbonio-admin-seeder checkout in ${dir}.`,
        `Clone it next to this repository: git clone ${SEEDER_REPO_URL}`,
        'or point CARBONIO_ADMIN_SEEDER_DIR to an existing checkout.',
      ].join('\n'),
    );
    return 1;
  }
  const installStatus = existsSync(join(dir, 'node_modules')) ? 0 : installSeeder(dir);
  return installStatus === 0 ? runPnpm(['seed', ...args], dir) : installStatus;
}

process.exit(seed(process.argv.slice(2), process.env));
