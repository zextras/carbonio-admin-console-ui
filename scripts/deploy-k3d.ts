/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

// Deploys the working copy (uncommitted changes included) to the local k3d of the carbonio-k3d repository:
// builds the console, packs it with the Dockerfile, imports the image into the cluster and applies the chart
// with that image. A later `make up` or `make upgrade` in carbonio-k3d goes back to the registry console.
//
// carbonio-k3d is looked for in CARBONIO_K3D_DIR, then next to this repository.
import { spawnSync } from 'child_process';
import { createHash } from 'crypto';
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import { join, relative, resolve } from 'path';

import { colorLog, getWorkspaceRoot } from './utils';

type RunOptions = { cwd?: string };
type Volume = { image?: { reference: string } };

const ROOT = getWorkspaceRoot();
const K3D_DIR = resolve(process.env.CARBONIO_K3D_DIR || join(ROOT, '..', 'carbonio-k3d'));
const LOCAL_KUBECTL = join(K3D_DIR, '.tools', 'bin', 'kubectl');
const KUBECTL = existsSync(LOCAL_KUBECTL) ? LOCAL_KUBECTL : 'kubectl';
const KUBE_ARGS = ['--context', 'k3d-carbonio', '-n', 'carbonio'];

const IMAGE_NAME = 'carbonio-admin-console-ui';
const DOCKERFILE = join(ROOT, 'Dockerfile');
// What the Dockerfile copies.
const BUILD_OUTPUT = join('dist', 'package', 'opt', 'zextras', 'admin', 'iris');
// The web proxy, and the only workload that mounts the console image.
const COMPOSED_UI = 'statefulset/carbonio-composed-ui';

function fail(message: string): never {
  console.error(`❌ ${message}`);
  process.exit(1);
}

// Runs a command with its output on the terminal; stops the script if it fails.
function run(command: string, args: Array<string>, options: RunOptions = {}): void {
  colorLog(`\n> ${command} ${args.join(' ')}`, 'cyan');
  const result = spawnSync(command, args, { cwd: ROOT, stdio: 'inherit', ...options });
  if (result.error) fail(`${command} could not be started: ${result.error.message}`);
  if (result.status !== 0) fail(`'${command} ${args.join(' ')}' failed.`);
}

function kubectl(args: Array<string>): string {
  const result = spawnSync(KUBECTL, [...KUBE_ARGS, ...args], { encoding: 'utf8' });
  if (result.error || result.status !== 0) {
    fail(
      `the k3d cluster does not answer: ${(result.error?.message ?? result.stderr).trim()}\n` +
        `Start it with 'make up' in ${K3D_DIR}.`,
    );
  }
  return result.stdout.trim();
}

function servedImage(): string | undefined {
  const { spec } = JSON.parse(kubectl(['get', COMPOSED_UI, '-o', 'json']));
  const volumes: Array<Volume> = spec.template.spec.volumes ?? [];
  return volumes.find(({ image }) => image?.reference.includes(`/${IMAGE_NAME}:`))?.image
    ?.reference;
}

// While Carbonio is being provisioned `make upgrade` changes nothing and still succeeds.
function isProvisioning(): boolean {
  const active = kubectl([
    'get',
    'job',
    'carbonio-provision',
    '--ignore-not-found',
    '-o',
    'jsonpath={.status.active}',
  ]);
  return Number(active) > 0;
}

function checkCheckout(): void {
  if (!existsSync(join(K3D_DIR, 'Makefile'))) {
    fail(`no carbonio-k3d checkout in ${K3D_DIR}. Set CARBONIO_K3D_DIR to it.`);
  }
}

function checkNotProvisioning(): void {
  if (isProvisioning()) {
    fail(
      `Carbonio is still being provisioned, so the console cannot be deployed yet. ` +
        `Follow it with 'make status WATCH=true' in ${K3D_DIR}, then try again.`,
    );
  }
}

// The tag follows the build output: the same build gives the same image, which restarts nothing.
function imageReference(): string {
  const output = join(ROOT, BUILD_OUTPUT);
  const files = readdirSync(output, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .toSorted((a, b) => a.localeCompare(b, 'en'));
  if (files.length === 0) fail(`the build left no files in ${output}.`);

  const digest = [DOCKERFILE, ...files]
    .reduce(
      (hash, file) => hash.update(`${relative(ROOT, file)}\0`).update(readFileSync(file)),
      createHash('sha256'),
    )
    .digest('hex');
  // The chart does not pull images named localhost/ from a registry.
  return `localhost/${IMAGE_NAME}:local-${digest.slice(0, 12)}`;
}

function packImage(image: string, workDir: string): void {
  // Only the Dockerfile and the build output: the repository is far too big for a build context.
  const context = join(workDir, 'context');
  cpSync(join(ROOT, BUILD_OUTPUT), join(context, BUILD_OUTPUT), { recursive: true });
  cpSync(DOCKERFILE, join(context, 'Dockerfile'));
  run('docker', ['build', '--quiet', '-t', image, context]);
}

function applyChart(image: string, workDir: string): void {
  const imageValues = join(workDir, 'admin-console-ui.json');
  writeFileSync(imageValues, JSON.stringify({ images: { [IMAGE_NAME]: image } }));
  // VALUES replaces the developer's own values file, so it is passed along.
  const ownValues = join(K3D_DIR, 'chart', 'values.local.yaml');
  const values = [...(existsSync(ownValues) ? [ownValues] : []), imageValues];
  run('make', ['upgrade', `VALUES=${values.join(' ')}`], { cwd: K3D_DIR });
}

function main(): void {
  checkCheckout();
  // Stops here, before the build, if the cluster does not answer.
  servedImage();

  colorLog(`🚀 Deploying ${ROOT} to k3d`, 'green');
  run('pnpm', ['build']);
  const image = imageReference();
  if (servedImage() === image) {
    colorLog(`\n✨ k3d already serves this build (${image})`, 'green');
    return;
  }
  checkNotProvisioning();

  const workDir = mkdtempSync(join(tmpdir(), 'deploy-k3d-'));
  // On exit and not at the end of main: fail() exits the process.
  process.on('exit', () => rmSync(workDir, { recursive: true, force: true }));
  packImage(image, workDir);
  run('make', ['import_image', `IMAGE=${image}`], { cwd: K3D_DIR });
  applyChart(image, workDir);

  const served = servedImage();
  if (served !== image) {
    fail(`after the upgrade k3d serves ${served ?? 'no console image'}, not ${image}.`);
  }
  run(KUBECTL, [...KUBE_ARGS, 'rollout', 'status', COMPOSED_UI, '--timeout=10m']);
  colorLog(`\n✨ k3d serves ${image}`, 'green');
}

main();
