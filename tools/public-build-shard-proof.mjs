import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const modes = ['--output-dir', '--verify-dir'];
const token = /^(Hero detail|Lance|Bond key icons) (--output-dir|--verify-dir): rejected (.+)$/u;
const evidenceKeys = ['source', 'tree', 'inputs', 'run', 'attempt', 'public'];
const proofKeys = ['shard', 'total', 'cut', 'planSHA256', 'offset', 'labels', 'negativeSHA256'];

export function orderedDigest(labels) {
  return createHash('sha256').update(labels.map(line => line + '\n').join('')).digest('hex');
}

function exactFields(value, keys) {
  assert.deepEqual(Object.keys(value).sort(), [...keys].sort(), 'Unexpected proof fields');
}

function cases(labels) {
  assert.ok(Array.isArray(labels) && labels.length >= 2 && labels.length % 2 === 0, 'Incomplete mode pairs');
  assert.equal(new Set(labels).size, labels.length, 'Duplicate case identifier');
  for (let i = 0; i < labels.length; i += 2) {
    const pair = labels.slice(i, i + 2).map(label => token.exec(label));
    assert.ok(pair.every(Boolean), 'Invalid case identifier');
    assert.deepEqual(pair.map(match => match[2]), modes, 'Invalid paired mode order');
    assert.deepEqual([pair[0][1], pair[0][3]], [pair[1][1], pair[1][3]], 'Unpaired case identifier');
  }
}

// Keep the trial's measured 60/40 balance, rounded at a complete case-pair boundary.
function splitAt(total) {
  assert.ok(Number.isSafeInteger(total) && total >= 4 && total % 2 === 0, 'Invalid plan size');
  const pairs = total / 2;
  return 2 * Math.max(1, Math.min(pairs - 1, Math.ceil(pairs * 3 / 5)));
}

export function chooseShard(labels, shard) {
  cases(labels);
  assert.ok(shard === 1 || shard === 2, 'Invalid shard');
  const total = labels.length;
  const cut = splitAt(total);
  const offset = shard === 1 ? 0 : cut;
  const selected = labels.slice(offset, shard === 1 ? cut : total);
  return { shard, total, cut, planSHA256: orderedDigest(labels), offset,
    labels: selected, negativeSHA256: orderedDigest(selected) };
}

export function verifyShards(first, second, expected) {
  const pairs = [first, second];
  for (const [index, job] of pairs.entries()) {
    assert.equal(job.result, 'success', 'Public shard did not succeed');
    exactFields(job.outputs, [...evidenceKeys, 'proof']);
    const { proof: encoded, ...evidence } = job.outputs;
    assert.ok(typeof encoded === 'string' && encoded.length <= 96000 && /^[A-Za-z0-9+/]+={0,2}$/.test(encoded),
      'Invalid bounded shard receipt');
    const bytes = Buffer.from(encoded, 'base64');
    assert.equal(bytes.toString('base64'), encoded, 'Noncanonical shard receipt encoding');
    const proof = JSON.parse(bytes.toString('utf8'));
    exactFields(proof, proofKeys);
    assert.equal(proof.shard, index + 1, 'Wrong shard ID');
    for (const key of ['source', 'tree', 'inputs', 'public']) {
      assert.match(evidence[key], key === 'source' || key === 'tree' ? /^[a-f0-9]{40}$/ : /^[a-f0-9]{64}$/);
    }
    for (const key of ['source', 'tree', 'inputs', 'run', 'attempt']) assert.equal(evidence[key], expected[key], 'Foreign source or run attempt');
    cases(proof.labels);
    assert.equal(proof.negativeSHA256, orderedDigest(proof.labels), 'Shard digest mismatch');
    pairs[index] = { evidence, proof };
  }
  const [a, b] = pairs;
  assert.deepEqual(a.evidence, b.evidence, 'Public source, tree, inputs or digest mismatch');
  const labels = [...a.proof.labels, ...b.proof.labels];
  const declared = [a.proof, b.proof];
  for (const [index, proof] of declared.entries()) {
    assert.deepEqual(proof, chooseShard(labels, index + 1), 'Incomplete, duplicated or reordered shard coverage');
  }
  return { evidence: a.evidence, total: labels.length, orderedSHA256: orderedDigest(labels) };
}
