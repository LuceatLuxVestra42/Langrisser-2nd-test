import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const ownerPath = 'canonical/hero-final-job-army-id-internal.v1.json';
const proofPath = 'evidence/source/jobs/hero-final-job-army-id-3-7.v1.json';
const relationsPath = 'canonical/hero-job-relations.v1.json';
const mobilityPath = 'canonical/hero-final-job-base-mobility.v1.json';

function check(condition, code, reason) {
  if (!condition) throw new Error(`NORMAL final Job Army_ID [${code}]: ${reason}`);
}

function keys(value, expected) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && isDeepStrictEqual(Object.keys(value).sort(), [...expected].sort());
}

export function validateHeroFinalJobArmyId({ owner, proof, relations, mobility }) {
  check(keys(proof, ['schemaVersion', 'source', 'jobs', 'armyEndpoints', 'normalFinalReferences'])
    && proof.schemaVersion === 1 && Array.isArray(proof.jobs)
    && proof.jobs.every(row => keys(row, ['jobId', 'sourceRecordIndex', 'Army_ID']))
    && Array.isArray(proof.armyEndpoints) && Array.isArray(proof.normalFinalReferences),
  'SCHEMA', 'proof shape');
  check(isDeepStrictEqual(proof.source, source), 'SOURCE', 'frozen JobInfo or ArmyInfo pin');
  check(proof.jobs.length === expected.length
    && proof.jobs.every((r, i) => r.jobId === expected[i][2])
    && new Set(proof.jobs.map(r => r.jobId)).size === proof.jobs.length, 'SET', 'ordered pilot Job IDs');
  for (const [i, [heroId, connectionId, jobId, index, armyId]] of expected.entries()) {
    const row = proof.jobs[i];
    check(row.sourceRecordIndex === index, 'LOCATOR', `JobInfo row for Job ${jobId}`);
    check(row.Army_ID === armyId, 'VALUE', `Army_ID for Job ${jobId}`);
  }
  check(isDeepStrictEqual(proof.armyEndpoints, endpointRows), 'ARMY', 'physical ArmyInfo endpoints');
  const refs = expected.map(([heroId, jobConnectionId, jobId]) => ({ heroId, jobConnectionId, jobId }));
  check(isDeepStrictEqual(proof.normalFinalReferences, refs), 'RELATION', 'ordered NORMAL final references');
  for (const { heroId, jobConnectionId, jobId } of refs) {
    check(relations.records.filter(r => r.heroId === heroId && r.jobId === jobId).length === 1
      && mobility.records.filter(r => r.heroId === heroId && r.connectionId === jobConnectionId && r.jobId === jobId).length === 1,
    'RELATION', `admitted Hero/connection/Job ${heroId}/${jobConnectionId}/${jobId}`);
  }
  check(keys(owner, ['schemaVersion', 'scope', 'records']) && owner.schemaVersion === 1
    && owner.scope === scope && Array.isArray(owner.records), 'OWNER', 'owner schema and scope');
  const canonical = proof.jobs.map(({ jobId, Army_ID }, index) => ({
    jobId, Army_ID, provenance: `${proofPath}#/jobs/${index}/Army_ID`,
  }));
  check(isDeepStrictEqual(owner.records, canonical), 'OWNER', 'unique ordered Army_ID records and provenance');
}

export async function validateHeroFinalJobArmyIdFromRoot(root) {
  async function load(path) {
    try {
      const bytes = await readFile(resolve(root, path));
      return { bytes, value: JSON.parse(bytes) };
    } catch (error) {
      if (error.code === 'ENOENT' || error instanceof SyntaxError) {
        check(false, 'LOAD', path);
      }
      throw error;
    }
  }
  const [owner, proof, relations, mobility] = await Promise.all(
    [ownerPath, proofPath, relationsPath, mobilityPath].map(load),
  );
  validateHeroFinalJobArmyId({ owner: owner.value, proof: proof.value, relations: relations.value, mobility: mobility.value });
  const digest = value => createHash('sha256').update(value.bytes).digest('hex');
  check(digest(proof) === proofDigest && digest(owner) === ownerDigest, 'BYTES', 'pinned owner and proof bytes');
  console.log('NORMAL final Job Army_ID pilot: PASS (5 Heroes; 10 unique Jobs)');
}

const scope = "NORMAL displayed final-job Army_ID, Heroes 3–7 pilot. Numeric JobInfo literal only.";
const source = {"job": {"ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c", "path": "data/configdata/ConfigDataJobInfo.json", "bytes": 2424034, "sha256": "2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf", "gitBlob": "4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133"}, "army": {"ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c", "path": "data/configdata/ConfigDataArmyInfo.json", "bytes": 24527, "sha256": "a7548167b1f7fdd2085a85f59e3f80a31e2a97145a48d413b9863483e139e7ad", "gitBlob": "d412bab69675ada2dd89ea9e0c6a4c0f73e658f5"}};
const expected = [[3, 35, 104, 3, 1], [3, 36, 605, 328, 6], [4, 46, 808, 496, 8], [4, 45, 810, 498, 8], [5, 54, 812, 500, 8], [5, 55, 813, 501, 8], [6, 64, 307, 196, 3], [6, 65, 306, 195, 3], [7, 75, 208, 52, 2], [7, 74, 205, 49, 2]];
const endpointRows = [{"sourceRecordIndex": 0, "ID": 1}, {"sourceRecordIndex": 1, "ID": 2}, {"sourceRecordIndex": 2, "ID": 3}, {"sourceRecordIndex": 5, "ID": 6}, {"sourceRecordIndex": 7, "ID": 8}];
const ownerDigest = "b538e0eb9730246cb95e8ca1ec831f884f1b06b07fbcab363f60236de7ca8840";
const proofDigest = "101bba8e7b66ce192a43f088f4e83f533c225996bf0ca4a374c158f8423a2705";
