// Runs the e2e suite against the local k3d (the carbonio-k3d repository), in one of two modes:
//
//   pnpm e2e:k3d [playwright args]   The deployed build. If k3d does not serve this checkout's
//                                    console yet, deploys it first: `make upgrade` with
//                                    ADMIN_CONSOLE_UI_DIR, then a restart of the mailbox.
//                                    --deploy deploys even when k3d is up to date.
//   pnpm e2e:dev [playwright args]   The Vite dev server (http://localhost:3001, or ADMIN_UI_URL)
//                                    serves the console from the working copy; k3d serves the rest.
//                                    Nothing is deployed. Playwright starts the dev server if it
//                                    is not running (webServer in playwright.config.ts).
//
// --shallow runs every test, @shallow included (pnpm e2e:shallow instead of pnpm e2e):
// pnpm e2e:k3d:shallow and pnpm e2e:dev:shallow.
//
// carbonio-k3d is looked for in CARBONIO_K3D_DIR, then next to this repository. Node only, so
// that it runs the same on Linux and macOS.
import { spawnSync } from 'child_process';
import { createHash } from 'crypto';
import { existsSync, lstatSync, readlinkSync, readFileSync } from 'fs';
import { resolve, join } from 'path';

const REPO = resolve(import.meta.dirname, '../../..');
const K3D_DIR = resolve(process.env.CARBONIO_K3D_DIR || join(REPO, '..', 'carbonio-k3d'));
const LOCAL_KUBECTL = join(K3D_DIR, '.tools', 'bin', 'kubectl');
const KUBECTL = existsSync(LOCAL_KUBECTL) ? LOCAL_KUBECTL : 'kubectl';
const KUBE_ARGS = ['--context', 'k3d-carbonio', '-n', 'carbonio'];
const DEV_SERVER_URL = 'http://localhost:3001';

// Records which source and which image the last deploy of this script put on k3d. Kept in the
// cluster, so a recreated cluster has none and gets a deploy.
const DEPLOY_RECORD = 'admin-ui-e2e-deployment';
const CONSOLE_IMAGE = '/carbonio-admin-console-ui:';

// What the console build is made from: every tracked or untracked (not ignored) file, except the
// e2e tests and the docs, so that editing a test does not cost a rebuild.
const SOURCE_PATHSPEC = ['.', ':(exclude)packages/e2e', ':(exclude)docs', ':(exclude,glob)**/*.md'];

function log(message) {
  console.log(`e2e-k3d: ${message}`);
}

function fail(message) {
  console.error(`e2e-k3d: ${message}`);
  process.exit(1);
}

// Runs a command and returns its stdout; stops the script if it fails.
function capture(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    ...options,
  });
  if (result.error) {
    fail(`${command} could not be started: ${result.error.message}`);
  }
  if (result.status !== 0) {
    fail(`'${command} ${args.join(' ')}' failed:\n${(result.stderr || '').trim()}`);
  }
  return result.stdout;
}

// Runs a command with its output on the terminal; stops the script if it fails.
function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.error) {
    fail(`${command} could not be started: ${result.error.message}`);
  }
  if (result.status !== 0) {
    fail(`'${command} ${args.join(' ')}' failed with exit code ${result.status}.`);
  }
}

function kubectl(args, options) {
  return capture(KUBECTL, [...KUBE_ARGS, ...args], options);
}

function sourceFingerprint() {
  const files = capture(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...SOURCE_PATHSPEC],
    {
      cwd: REPO,
    },
  )
    .split('\0')
    .filter(Boolean);
  const hash = createHash('sha256');
  for (const file of [...new Set(files)].sort()) {
    const full = join(REPO, file);
    hash.update(`${file}\0`);
    let stat;
    try {
      stat = lstatSync(full);
    } catch {
      // Tracked but deleted in the working copy.
      hash.update('deleted\0');
      continue;
    }
    if (stat.isSymbolicLink()) {
      hash.update(`link:${readlinkSync(full)}\0`);
    } else if (stat.isFile()) {
      hash.update(readFileSync(full));
      hash.update('\0');
    }
  }
  return hash.digest('hex');
}

// The admin console image the cluster serves now: carbonio-composed-ui mounts it as a volume.
function servedImage() {
  const composedUi = JSON.parse(
    kubectl(['get', 'statefulset', 'carbonio-composed-ui', '-o', 'json']),
  );
  const volume = (composedUi.spec.template.spec.volumes ?? []).find((v) =>
    v.image?.reference?.includes(CONSOLE_IMAGE),
  );
  return volume?.image.reference;
}

function deployRecord() {
  const output = kubectl([
    'get',
    'configmap',
    DEPLOY_RECORD,
    '--ignore-not-found',
    '-o',
    'json',
  ]).trim();
  return output ? JSON.parse(output).data ?? {} : undefined;
}

function writeDeployRecord(fingerprint, image) {
  const manifest = {
    apiVersion: 'v1',
    kind: 'ConfigMap',
    metadata: { name: DEPLOY_RECORD, namespace: 'carbonio' },
    data: { fingerprint, image, source: REPO, deployedAt: new Date().toISOString() },
  };
  kubectl(['apply', '-f', '-'], { input: JSON.stringify(manifest) });
}

function deploy(fingerprint) {
  log(`deploying ${REPO} to k3d (make upgrade in ${K3D_DIR})`);
  run('make', ['upgrade'], { cwd: K3D_DIR, env: { ...process.env, ADMIN_CONSOLE_UI_DIR: REPO } });

  log('restarting the mailbox');
  run(KUBECTL, [...KUBE_ARGS, 'rollout', 'restart', 'statefulset/carbonio-mailbox']);
  run(KUBECTL, [
    ...KUBE_ARGS,
    'rollout',
    'status',
    'statefulset/carbonio-mailbox',
    '--timeout=20m',
  ]);

  const localUi = join(K3D_DIR, '.generated', 'local-ui.json');
  const built = JSON.parse(readFileSync(localUi, 'utf8')).images?.['carbonio-admin-console-ui'];
  const served = servedImage();
  if (!built || built !== served) {
    fail(
      `after the upgrade k3d serves ${served ?? 'no console image'}, not the build ${
        built ?? '(none in ' + localUi + ')'
      }.`,
    );
  }
  writeDeployRecord(fingerprint, served);
  log(`k3d serves ${served}`);
}

function ensureDeployed(force) {
  if (!existsSync(join(K3D_DIR, 'Makefile'))) {
    fail(`no carbonio-k3d checkout in ${K3D_DIR}. Set CARBONIO_K3D_DIR to it.`);
  }
  const reachable = spawnSync(
    KUBECTL,
    [...KUBE_ARGS, 'get', 'statefulset', 'carbonio-composed-ui'],
    { encoding: 'utf8' },
  );
  if (reachable.error || reachable.status !== 0) {
    fail(
      `the k3d cluster does not answer (${(
        reachable.stderr ||
        reachable.error?.message ||
        ''
      ).trim()}). Start it with 'make up' in ${K3D_DIR}.`,
    );
  }

  const fingerprint = sourceFingerprint();
  const record = deployRecord();
  const served = servedImage();
  if (force) {
    log('--deploy given');
  } else if (!record) {
    log('no deploy of this script recorded on k3d');
  } else if (record.image !== served) {
    log(`k3d serves ${served ?? 'no console image'}, not the recorded ${record.image}`);
  } else if (record.fingerprint !== fingerprint && record.source === REPO) {
    log(`the source changed since the deploy of ${record.deployedAt}`);
  } else if (record.fingerprint !== fingerprint) {
    log(
      `k3d serves another checkout (${record.source ?? 'unknown'}, deployed ${
        record.deployedAt ?? 'at an unknown time'
      })`,
    );
  } else {
    log(`k3d already serves this checkout (${served}), skipping the deploy`);
    return;
  }
  deploy(fingerprint);
}

function main() {
  const args = process.argv.slice(2);
  const devMode = args.includes('--dev');
  const ownFlags = ['--dev', '--deploy', '--shallow'];
  const playwrightArgs = args.filter((arg) => !ownFlags.includes(arg));
  const script = args.includes('--shallow') ? 'e2e:shallow' : 'e2e';
  const env = { ...process.env };

  if (devMode) {
    env.ADMIN_UI_URL ??= DEV_SERVER_URL;
    log(`the console comes from the dev server at ${env.ADMIN_UI_URL}; nothing is deployed`);
  } else {
    ensureDeployed(args.includes('--deploy'));
  }

  const result = spawnSync('pnpm', [script, ...playwrightArgs], {
    cwd: REPO,
    stdio: 'inherit',
    env,
  });
  if (result.error) {
    fail(`pnpm could not be started: ${result.error.message}`);
  }
  process.exit(result.status ?? 1);
}

main();
