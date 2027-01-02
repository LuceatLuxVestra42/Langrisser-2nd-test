import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { cp, rm } from 'node:fs/promises';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { performance } from 'node:perf_hooks';

const beneath = (path, root) => path === root || path.startsWith(root + sep);
const isAbsent = (path) => {
  try { lstatSync(path); return false; } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return true;
  }
};

function mountPoints() {
  return readFileSync('/proc/self/mountinfo', 'utf8').trimEnd().split('\n').map(line =>
    line.split(' ')[4].replace(/\\([0-7]{3})/g, (_, digits) => String.fromCharCode(parseInt(digits, 8))));
}

function sudo(command, args) {
  const result = spawnSync('sudo', ['-n', '--', command, ...args], {
    encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' },
  });
  return result;
}

function requireSuccess(result, operation) {
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(`Fixture ${operation} failed (status ${result.status}, signal ${result.signal})`);
}

export function createBuildFixtures(temp, option = process.env.LANGRISSER_TEST_BUILD_FIXTURES) {
  if (option !== undefined && option !== 'overlay') throw Error('Unknown public test-build fixture option');
  const optedIn = option === 'overlay';
  const began = performance.now();
  const root = resolve(temp);
  const mounts = new Map();
  const digest = createHash('sha256');
  const shard = process.env.LANGRISSER_TEST_BUILD_SHARD;
  const experiment = shard !== undefined;
  const orderedPlan = createHash('sha256');
  const receipts = [];
  let planned = 0;
  let pending = null;
  const cut = 598, expectedCount = 994;
  if (experiment) {
    assert.ok(optedIn && process.platform === 'linux' && ['all','1','2'].includes(shard), 'Invalid isolated shard test mode');
    assert.ok(process.env.RUNNER_TEMP && process.env.LANGRISSER_TEST_BUILD_RESULT_FILE, 'Missing shard result path');
    assert.equal(resolve(process.env.LANGRISSER_TEST_BUILD_RESULT_FILE), join(resolve(process.env.RUNNER_TEMP), 'shard-proof.json'), 'Unexpected shard result destination');
  }
  function select(line) {
    if (!experiment) return true;
    assert.equal(pending, null, 'Selected negative did not complete');
    const normalized = line.trimEnd();
    const index = ++planned;
    orderedPlan.update(normalized + '\n');
    const selected = shard === 'all' || (shard === '1' ? index <= cut : index > cut);
    if (selected) pending = { index, line: normalized };
    return selected;
  }
  let negativeCount = 0;
  let mode = optedIn ? 'overlay' : 'copy';
  const stats = { source: 0, package: 0, setupMs: 0, cleanupMs: 0 };
  const ordinaryCleanup = path => rm(path, { recursive: true, force: true });

  function safeDirectory(path) {
    assert.ok(beneath(path, root) && realpathSync(path) === path && lstatSync(path).isDirectory(),
      'Fixture path must be a direct, real scratch directory');
  }

  function noMounts(path) {
    assert.ok(!mountPoints().some(destination => beneath(destination, path)), 'Refusing to delete a mounted fixture');
  }

  function mount(from, to, preflight = false) {
    safeDirectory(from);
    safeDirectory(dirname(to));
    assert.ok(from !== to && !beneath(to, from) && !beneath(from, to) && isAbsent(to),
      'Fixture destination must be absent and separate from the lower tree');
    assert.ok(!mountPoints().some(destination => beneath(destination, from)), 'Fixture lower must be unmounted');
    const layer = mkdtempSync(join(root, 'overlay-layer-'));
    mounts.set(to, layer);
    const upper = join(layer, 'upper');
    const work = join(layer, 'work');
    mkdirSync(upper);
    mkdirSync(work);
    mkdirSync(to);
    const result = sudo('mount', ['-t', 'overlay', 'overlay', '-o',
      `lowerdir=${from},upperdir=${upper},workdir=${work}`, '--', to]);
    const mounted = mountPoints().includes(to);
    const unsupported = result.error?.code === 'ENOENT' ||
      (result.status === 1 && /^sudo: .*password is required/m.test(result.stderr)) ||
      (result.status === 32 && /permission denied|operation not permitted|unknown filesystem type|not supported/i.test(result.stderr));
    if (preflight && !mounted && unsupported) {
      noMounts(to);
      noMounts(layer);
      rmSync(layer, { recursive: true });
      mounts.delete(to);
      return false;
    }
    requireSuccess(result, 'mount');
    assert.ok(mounted, 'Successful mount command did not establish the fixture mount');
    return true;
  }

  async function cleanup(path) {
    const target = resolve(path);
    assert.ok(beneath(target, root), 'Refusing cleanup outside fixture scratch');
    if (!optedIn || process.platform !== 'linux') return ordinaryCleanup(target);
    if (!isAbsent(target)) safeDirectory(target);
    const start = performance.now();
    for (const [destination, layer] of [...mounts].reverse()) {
      if (!beneath(destination, target)) continue;
      if (mountPoints().includes(destination)) {
        safeDirectory(destination);
        requireSuccess(sudo('umount', ['--', destination]), 'unmount');
      }
      noMounts(destination);
      safeDirectory(layer);
      assert.ok(dirname(layer) === root && /^overlay-layer-[A-Za-z0-9]+$/.test(basename(layer)),
        'Refusing privileged cleanup outside a dedicated layer');
      noMounts(layer);
      requireSuccess(sudo('rm', ['-rf', '--one-file-system', '--', layer]), 'layer removal');
      assert.ok(isAbsent(layer), 'Fixture layer leaked after removal');
      mounts.delete(destination);
    }
    noMounts(target);
    await ordinaryCleanup(target);
    stats.cleanupMs += performance.now() - start;
  }

  async function probe() {
    if (!optedIn) return;
    if (process.platform !== 'linux') {
      mode = 'copy-fallback';
      console.log('COPY_SUPPORT_UNAVAILABLE overlay non-Linux runner; using ordinary copy');
      return;
    }
    assert.match(root, /^\/[-A-Za-z0-9_./]+\/public-build-test-[A-Za-z0-9]+$/);
    safeDirectory(root);
    const probeDir = mkdtempSync(join(root, 'overlay-probe-'));
    const lower = join(probeDir, 'baseline');
    const first = join(probeDir, 'first');
    const second = join(probeDir, 'second');
    mkdirSync(lower);
    writeFileSync(join(lower, 'one'), 'one');
    writeFileSync(join(lower, 'two'), 'two');
    writeFileSync(join(lower, 'three'), 'three');
    let supported;
    try {
      supported = mount(lower, first, true);
      if (supported) {
        writeFileSync(join(first, 'one'), 'changed');
        renameSync(join(first, 'two'), join(first, 'renamed'));
        rmSync(join(first, 'three'));
        writeFileSync(join(first, 'extra'), 'extra');
        await cleanup(first);
        mount(lower, second);
        for (const view of [lower, second]) {
          for (const name of ['one', 'two', 'three']) assert.equal(readFileSync(join(view, name), 'utf8'), name);
          assert.ok(isAbsent(join(view, 'renamed')) && isAbsent(join(view, 'extra')));
        }
      }
    } finally {
      await cleanup(probeDir);
    }
    if (!supported) {
      mode = 'copy-fallback';
      console.log('COPY_SUPPORT_UNAVAILABLE overlay mount rejected during probe; using ordinary copy');
    } else {
      console.log('COPY_SUPPORT_PASS overlay create/modify/delete/rename and fresh independent fixture');
    }
  }

  async function copy(from, to) {
    const start = performance.now();
    const source = join(root, 'approved-source');
    const pkg = join(root, 'approved-keys');
    assert.ok(from === source || from === pkg, 'Unexpected public fixture baseline');
    assert.ok(dirname(dirname(to)) === root && isAbsent(to), 'Unexpected or existing public fixture destination');
    if (mode === 'overlay') mount(from, to);
    else await cp(from, to, { recursive: true });
    stats[from === pkg ? 'package' : 'source']++;
    stats.setupMs += performance.now() - start;
  }

  function rejected(line) {
    if (experiment) {
      assert.ok(pending && pending.line === line.trimEnd(), 'Rejection differs from selected case');
      receipts.push(pending);
      pending = null;
    }
    if (optedIn) {
      digest.update(line.trimEnd() + '\n');
      negativeCount++;
    }
    console.log(line);
  }

  async function finish() {
    await cleanup(root);
    assert.equal(mounts.size, 0, 'Public fixture mount leak');
    if (!optedIn) return;
    console.log('COPY_ISOLATION_STATS ' + JSON.stringify({ mode, ...stats, elapsedMs: performance.now() - began }));
  }

  function reportRejections() {
    if (!optedIn) return;
    const negativeSHA256 = digest.digest('hex');
    console.log('COPY_ISOLATION_REJECTIONS ' + JSON.stringify({ mode, negativeCount, negativeSHA256 }));
    if (experiment) {
      assert.equal(pending, null, 'Pending rejection');
      assert.equal(planned, expectedCount, 'Trial baseline plan changed');
      assert.equal(mode, 'overlay', 'Trial must use existing overlay fixtures; no copy fallback');
      assert.equal(receipts.length, shard === 'all' ? expectedCount : shard === '1' ? cut : expectedCount - cut);
      const planSHA256 = orderedPlan.digest('hex');
      assert.equal(planSHA256, '32bdf4a81af3222a7efa1355d68d4433d16ce36a02a8ab84d5e28ce486d43a06', 'Prior ordered 994 case plan mismatch');
      writeFileSync(process.env.LANGRISSER_TEST_BUILD_RESULT_FILE, JSON.stringify({ shard, planned, cut, planSHA256, negativeCount, negativeSHA256, receipts, source: process.env.GITHUB_SHA, run: process.env.GITHUB_RUN_ID, attempt: process.env.GITHUB_RUN_ATTEMPT, setupMs: stats.setupMs, cleanupMs: stats.cleanupMs, elapsedMs: performance.now() - began }) + '\n', { flag: 'wx' });
    }
  }

  return { copy, cleanup, probe, select, rejected, finish, reportRejections };
}
