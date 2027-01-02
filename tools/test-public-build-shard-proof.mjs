import assert from 'node:assert/strict';
import { chooseShard, orderedDigest, verifyShards } from './public-build-shard-proof.mjs';

const labels = Array.from({ length: 5 }, (_, i) =>
  ['--output-dir', '--verify-dir'].map(mode => `Lance ${mode}: rejected fixture-${i}`)).flat();
const expected = { source: 'a'.repeat(40), tree: 'b'.repeat(40), inputs: 'c'.repeat(64), run: '100', attempt: '2' };
const evidence = { ...expected, public: 'd'.repeat(64) };
const encode = (proof) => Buffer.from(JSON.stringify(proof)).toString('base64');
const pair = () => [1, 2].map(shard => ({
  result: 'success', outputs: { ...evidence, proof: encode(chooseShard(labels, shard)) },
}));
const verify = (jobs) => verifyShards(...jobs, expected);
assert.deepEqual(verify(pair()), { evidence, total: labels.length, orderedSHA256: orderedDigest(labels) });
assert.equal(chooseShard(labels.slice(0, 4), 1).cut, 2);
assert.equal(chooseShard(labels, 1).cut, 6);

function rejects(mutate, pattern) {
  const jobs = pair();
  mutate(jobs);
  assert.throws(() => verify(jobs), pattern);
}
function alter(job, change) {
  const proof = JSON.parse(Buffer.from(job.outputs.proof, 'base64').toString('utf8'));
  change(proof);
  job.outputs.proof = encode(proof);
}

for (const result of ['failure', 'cancelled', 'skipped']) {
  rejects((jobs) => { jobs[1].result = result; }, /did not succeed/);
}
rejects((jobs) => { delete jobs[1].outputs.proof; }, /Unexpected proof fields/);
rejects((jobs) => { jobs[1].outputs.proof = ''; }, /Invalid bounded shard receipt/);
rejects((jobs) => { jobs[1] = jobs[0]; }, /Wrong shard ID/);
rejects((jobs) => alter(jobs[0], (proof) => {
  proof.labels.splice(0, 2);
  proof.negativeSHA256 = orderedDigest(proof.labels);
}), /coverage/);
rejects((jobs) => alter(jobs[1], (proof) => {
  proof.labels.splice(0, 2, ...labels.slice(0, 2));
  proof.negativeSHA256 = orderedDigest(proof.labels);
}), /Duplicate case identifier/);
rejects((jobs) => alter(jobs[0], (proof) => {
  proof.labels.push(...proof.labels.splice(0, 2));
  proof.negativeSHA256 = orderedDigest(proof.labels);
}), /coverage/);
rejects((jobs) => alter(jobs[0], (proof) => {
  [proof.labels[0], proof.labels[1]] = [proof.labels[1], proof.labels[0]];
  proof.negativeSHA256 = orderedDigest(proof.labels);
}), /paired mode order/);
rejects((jobs) => alter(jobs[1], (proof) => { proof.offset++; }), /coverage/);
rejects((jobs) => alter(jobs[1], (proof) => { proof.negativeSHA256 = 'f'.repeat(64); }), /Shard digest mismatch/);
for (const key of ['source', 'tree', 'inputs', 'run', 'attempt']) {
  rejects((jobs) => { jobs[1].outputs[key] = 'f'.repeat(expected[key].length); }, /Foreign source or run attempt/);
}
rejects((jobs) => { jobs[1].outputs.public = 'f'.repeat(64); }, /Public source, tree, inputs or digest mismatch/);
