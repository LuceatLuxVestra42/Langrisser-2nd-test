import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export const CANONICAL = 'canonical/hero-soldier-command-base.v1.json';
export const LANCE_EVIDENCE = 'evidence/source/configdata/hero-16-soldier-command-base.v1.json';
export const EVIDENCE = 'evidence/source/configdata/hero-15-soldier-command-base.v1.json';
export const BATCH_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-1-3-4-5-6.v1.json';
export const NEXT_BATCH_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-7-8-9-10-11-12-13-14-17-18.v1.json';
export const DETAIL_BATCH_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-19-20-21-22-23-24-25-26-27-28-29-30-31-32-33-34-35-36-37-38-39-40-41-42-43-44-45-47-48-49.v1.json';
export const DETAIL50_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-51-52-53-54-55-56-57-58-59-60-61-62-63-64-65-66-67-69-70-71-72-73-74-75-76-77-78-79-80-81-82-83-84-85-86-87-88-89-91-92-93-94-95-96-97-98-99-100-101-102.v1.json';
export const DETAIL50B_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-103-104-105-106-108-109-110-111-112-113-114-115-116-118-119-120-121-122-123-124-125-126-127-129-130-131-132-133-134-135-136-137-138-139-140-141-142-143-144-145-146-147-148-99161-99162-99163-99164-99165-99166-99167.v1.json';
export const DETAIL50C_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-99168-through-99217.v1.json';
export const DETAIL50D_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-99218-through-99267.v1.json';
export const DETAIL50E_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-99268-through-99287.v1.json';
const SOURCE_PATH = 'data/configdata/ConfigDataHeroInfo.json';
const HERO_IDENTITY = 'canonical/hero-identities.v1.json';
const SOURCE_FIELDS = { hp: 'HPCmd_INI', magicDf: 'MagicDFCmd_INI' };

const BATCH_FIELDS = { hp: 'HPCmd_INI', at: 'ATCmd_INI', df: 'DFCmd_INI', magicDf: 'MagicDFCmd_INI' };
const BATCH_SOURCE = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  path: SOURCE_PATH,
  byteLength: 16894185,
  gitBlobSha1: '728daab3370f0c7779449663ea02e638677944d4',
  sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b',
};
const BATCH_RECORDS = [
  { index: 1, id: 1, raw: { hp: 500, at: 1000, df: 500, magicDf: 500 } },
  { index: 2, id: 3, raw: { hp: 1000, at: 500, df: 1000 } },
  { index: 3, id: 4, raw: { hp: 1000, df: 500, magicDf: 1000 } },
  { index: 4, id: 5, raw: { df: 1000, magicDf: 1500 } },
  { index: 5, id: 6, raw: { hp: 1500, at: 1500 } },
];

const NEXT_BATCH_RECORDS = [
  { index: 6, id: 7, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 7, id: 8, raw: { at: 1500, magicDf: 1500 } },
  { index: 8, id: 9, raw: { hp: 1500, magicDf: 1500 } },
  { index: 9, id: 10, raw: { hp: 1000, df: 1000, magicDf: 1000 } },
  { index: 10, id: 11, raw: { at: 1500, df: 1000 } },
  { index: 11, id: 12, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 12, id: 13, raw: { at: 1500, magicDf: 1000 } },
  { index: 13, id: 14, raw: { at: 1000, df: 1000, magicDf: 1000 } },
  { index: 16, id: 17, raw: { hp: 1000, df: 500, magicDf: 1000 } },
  { index: 17, id: 18, raw: { hp: 1000, at: 1500 } },
];

const DETAIL_BATCH_RECORDS = [
  { index: 18, id: 19, raw: { hp: 1000, df: 1000 } },
  { index: 19, id: 20, raw: { hp: 1000, at: 1500 } },
  { index: 20, id: 21, raw: { hp: 1500, df: 1000 } },
  { index: 21, id: 22, raw: { hp: 500, at: 500, df: 500, magicDf: 500 } },
  { index: 22, id: 23, raw: { hp: 1000, at: 1000 } },
  { index: 23, id: 24, raw: { hp: 500, at: 500, df: 1000 } },
  { index: 24, id: 25, raw: { hp: 1500, at: 1500 } },
  { index: 25, id: 26, raw: { at: 1500, magicDf: 1500 } },
  { index: 26, id: 27, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 27, id: 28, raw: { at: 1500, magicDf: 1500 } },
  { index: 28, id: 29, raw: { df: 1500, magicDf: 1500 } },
  { index: 29, id: 30, raw: { at: 1500, magicDf: 1000 } },
  { index: 30, id: 31, raw: { hp: 500, df: 1000, magicDf: 1000 } },
  { index: 31, id: 32, raw: { hp: 1000, at: 500, df: 1000 } },
  { index: 32, id: 33, raw: { hp: 1000, df: 1500 } },
  { index: 33, id: 34, raw: { hp: 1000, at: 1500 } },
  { index: 34, id: 35, raw: { hp: 1000, df: 1000, magicDf: 500 } },
  { index: 35, id: 36, raw: { hp: 1500, at: 1000 } },
  { index: 36, id: 37, raw: { hp: 1500, at: 500, df: 1000 } },
  { index: 37, id: 38, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 38, id: 39, raw: { hp: 1000, at: 500, magicDf: 1000 } },
  { index: 39, id: 40, raw: { at: 1000, df: 500, magicDf: 500 } },
  { index: 40, id: 41, raw: { hp: 1000, df: 1000 } },
  { index: 41, id: 42, raw: { hp: 1000, at: 1000 } },
  { index: 42, id: 43, raw: { df: 1000, magicDf: 1000 } },
  { index: 43, id: 44, raw: { at: 1000, df: 1000 } },
  { index: 44, id: 45, raw: { hp: 1000, df: 1000 } },
  { index: 46, id: 47, raw: { at: 1000, magicDf: 1000 } },
  { index: 47, id: 48, raw: { df: 1000, magicDf: 1000 } },
  { index: 48, id: 49, raw: { hp: 500, at: 1000, df: 1000 } },
];

const DETAIL50_RECORDS = [
  { index: 50, id: 51, raw: { hp: 1000, at: 1000, magicDf: 1000 } },
  { index: 51, id: 52, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 52, id: 53, raw: { hp: 1500, at: 1500 } },
  { index: 53, id: 54, raw: { hp: 500, df: 1000, magicDf: 1500 } },
  { index: 54, id: 55, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 55, id: 56, raw: { at: 500, df: 1000, magicDf: 1500 } },
  { index: 56, id: 57, raw: { hp: 1500, at: 500, df: 1500, magicDf: 1000 } },
  { index: 57, id: 58, raw: { hp: 1000, at: 500, df: 1000 } },
  { index: 58, id: 59, raw: { hp: 1000, df: 1000, magicDf: 1000 } },
  { index: 59, id: 60, raw: { hp: 500, at: 1500, magicDf: 1000 } },
  { index: 60, id: 61, raw: { at: 500, df: 1000, magicDf: 1500 } },
  { index: 61, id: 62, raw: { hp: 1000, at: 500, df: 1000 } },
  { index: 62, id: 63, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 63, id: 64, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 64, id: 65, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 65, id: 66, raw: { at: 1500, df: 1000, magicDf: 500 } },
  { index: 66, id: 67, raw: { hp: 500, at: 1500, df: 1000 } },
  { index: 67, id: 69, raw: { hp: 1500, df: 1000, magicDf: 500 } },
  { index: 68, id: 70, raw: { hp: 1000, at: 1500, magicDf: 500 } },
  { index: 69, id: 71, raw: { at: 500, df: 1000, magicDf: 1500 } },
  { index: 70, id: 72, raw: { hp: 1000, at: 1000, magicDf: 1000 } },
  { index: 71, id: 73, raw: { hp: 500, at: 500, df: 1000, magicDf: 500 } },
  { index: 72, id: 74, raw: { df: 1000, magicDf: 1500 } },
  { index: 73, id: 75, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 74, id: 76, raw: { hp: 1500, at: 1500 } },
  { index: 75, id: 77, raw: { hp: 500, at: 1000, df: 500, magicDf: 500 } },
  { index: 76, id: 78, raw: { hp: 1000, at: 500, magicDf: 1000 } },
  { index: 77, id: 79, raw: { hp: 1000, at: 1000, magicDf: 1000 } },
  { index: 78, id: 80, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 79, id: 81, raw: { hp: 1000, df: 1000, magicDf: 500 } },
  { index: 80, id: 82, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 81, id: 83, raw: { hp: 1000, at: 2000 } },
  { index: 82, id: 84, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 83, id: 85, raw: { hp: 1500, at: 1500 } },
  { index: 84, id: 86, raw: { hp: 1500, df: 1000 } },
  { index: 85, id: 87, raw: { hp: 1000, df: 1000, magicDf: 1000 } },
  { index: 86, id: 88, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 87, id: 89, raw: { hp: 500, at: 1500, magicDf: 1000 } },
  { index: 88, id: 91, raw: { hp: 1500, df: 500, magicDf: 1000 } },
  { index: 89, id: 92, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 90, id: 93, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 91, id: 94, raw: { hp: 1500, at: 1500 } },
  { index: 92, id: 95, raw: { hp: 1000, at: 500, magicDf: 1000 } },
  { index: 93, id: 96, raw: { hp: 500, df: 1000, magicDf: 1000 } },
  { index: 94, id: 97, raw: { hp: 1500, df: 1000, magicDf: 500 } },
  { index: 95, id: 98, raw: { hp: 1000, df: 1000, magicDf: 1000 } },
  { index: 96, id: 99, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 97, id: 100, raw: { hp: 1000, df: 1000, magicDf: 1000 } },
  { index: 98, id: 101, raw: { hp: 1500, at: 1000, df: 500 } },
  { index: 99, id: 102, raw: { hp: 1000, at: 500, df: 1000, magicDf: 500 } },
];

const DETAIL50B_RECORDS = [
  { index: 100, id: 103, raw: { hp: 1500, at: 1000, magicDf: 500 } },
  { index: 101, id: 104, raw: { at: 1500, magicDf: 1500 } },
  { index: 102, id: 105, raw: { at: 500, df: 1000, magicDf: 1500 } },
  { index: 103, id: 106, raw: { hp: 1000, at: 500, magicDf: 1500 } },
  { index: 104, id: 108, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 105, id: 109, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 106, id: 110, raw: { hp: 500, at: 1500, df: 500, magicDf: 500 } },
  { index: 107, id: 111, raw: { hp: 1500, at: 500, df: 1000 } },
  { index: 108, id: 112, raw: { hp: 2000, at: 500, df: 1500, magicDf: 500 } },
  { index: 109, id: 113, raw: { at: 1500, df: 500, magicDf: 1000 } },
  { index: 110, id: 114, raw: { at: 1500, df: 500, magicDf: 1000 } },
  { index: 111, id: 115, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 112, id: 116, raw: { at: 1500, df: 500, magicDf: 1000 } },
  { index: 113, id: 118, raw: { hp: 1500, df: 1500 } },
  { index: 114, id: 119, raw: { at: 1500, magicDf: 1500 } },
  { index: 115, id: 120, raw: { hp: 1500, at: 500, df: 1000, magicDf: 1000 } },
  { index: 116, id: 121, raw: { at: 1500, magicDf: 1500 } },
  { index: 117, id: 122, raw: { hp: 1000, at: 500, df: 1500 } },
  { index: 118, id: 123, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 119, id: 124, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 120, id: 125, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 121, id: 126, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 122, id: 127, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 123, id: 129, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 124, id: 130, raw: { at: 1000, df: 1500, magicDf: 500 } },
  { index: 125, id: 131, raw: { hp: 1000, at: 500, df: 500, magicDf: 500 } },
  { index: 126, id: 132, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 127, id: 133, raw: { hp: 500, at: 1500, df: 500, magicDf: 500 } },
  { index: 128, id: 134, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 129, id: 135, raw: { hp: 1000, at: 500, df: 1000, magicDf: 500 } },
  { index: 130, id: 136, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 131, id: 137, raw: { hp: 1500, at: 1500 } },
  { index: 132, id: 138, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 133, id: 139, raw: { hp: 500, at: 1500, magicDf: 500 } },
  { index: 134, id: 140, raw: { hp: 1500, at: 1500 } },
  { index: 135, id: 141, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 136, id: 142, raw: { hp: 500, at: 500, df: 1000, magicDf: 500 } },
  { index: 137, id: 143, raw: { hp: 500, at: 1500, df: 500, magicDf: 500 } },
  { index: 138, id: 144, raw: { at: 1500, df: 1500 } },
  { index: 139, id: 145, raw: { hp: 500, df: 1000, magicDf: 1000 } },
  { index: 140, id: 146, raw: { at: 500, df: 1500, magicDf: 1000 } },
  { index: 141, id: 147, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 142, id: 148, raw: { hp: 1500, at: 500, df: 500 } },
  { index: 143, id: 99161, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 144, id: 99162, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 145, id: 99163, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 146, id: 99164, raw: { hp: 500, at: 1500, df: 500, magicDf: 500 } },
  { index: 147, id: 99165, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 148, id: 99166, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 149, id: 99167, raw: { hp: 500, at: 500, df: 1500 } },
];

const DETAIL50C_RECORDS = [
  { index: 150, id: 99168, raw: { hp: 1000, df: 500, magicDf: 1500 } },
  { index: 151, id: 99169, raw: { at: 1000, df: 1000, magicDf: 1000 } },
  { index: 152, id: 99170, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 153, id: 99171, raw: { hp: 500, at: 500, df: 1000, magicDf: 1000 } },
  { index: 154, id: 99172, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 155, id: 99173, raw: { hp: 500, at: 1500, df: 1000, magicDf: 1500 } },
  { index: 156, id: 99174, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 157, id: 99175, raw: { at: 1000, df: 1500, magicDf: 500 } },
  { index: 158, id: 99176, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 159, id: 99177, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 160, id: 99178, raw: { at: 1500, df: 500, magicDf: 1000 } },
  { index: 161, id: 99179, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 162, id: 99180, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 163, id: 99181, raw: { hp: 500, at: 1500, df: 500, magicDf: 500 } },
  { index: 164, id: 99182, raw: { hp: 1500, at: 1000, df: 500 } },
  { index: 165, id: 99183, raw: { hp: 1000, at: 1000, magicDf: 1000 } },
  { index: 166, id: 99184, raw: { hp: 500, at: 500, df: 1500, magicDf: 500 } },
  { index: 167, id: 99185, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 168, id: 99186, raw: { hp: 500, at: 1000, magicDf: 1500 } },
  { index: 169, id: 99187, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 170, id: 99188, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 171, id: 99189, raw: { hp: 500, at: 1500, df: 500, magicDf: 500 } },
  { index: 172, id: 99190, raw: { hp: 1500, df: 1500 } },
  { index: 173, id: 99191, raw: { hp: 500, at: 500, df: 500, magicDf: 1500 } },
  { index: 174, id: 99192, raw: { hp: 500, at: 1500, df: 500, magicDf: 500 } },
  { index: 175, id: 99193, raw: { hp: 1000, at: 500, df: 500, magicDf: 1000 } },
  { index: 176, id: 99194, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 177, id: 99195, raw: { hp: 1500, at: 1000, magicDf: 500 } },
  { index: 178, id: 99196, raw: { at: 500, df: 1000, magicDf: 1500 } },
  { index: 179, id: 99197, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 180, id: 99198, raw: { hp: 1500, at: 500, df: 500, magicDf: 500 } },
  { index: 181, id: 99199, raw: { at: 1500, df: 1000, magicDf: 500 } },
  { index: 182, id: 99200, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 183, id: 99201, raw: { hp: 500, at: 500, df: 1500, magicDf: 500 } },
  { index: 184, id: 99202, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 185, id: 99203, raw: { hp: 1000, at: 1000, df: 1000 } },
  { index: 186, id: 99204, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 187, id: 99205, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 188, id: 99206, raw: { hp: 1500, at: 1000, magicDf: 500 } },
  { index: 189, id: 99207, raw: { at: 1000, df: 1000, magicDf: 1000 } },
  { index: 190, id: 99208, raw: { hp: 500, at: 1500, df: 1000 } },
  { index: 191, id: 99209, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 192, id: 99210, raw: { at: 500, df: 1500, magicDf: 1000 } },
  { index: 193, id: 99211, raw: { at: 1000, df: 1500, magicDf: 500 } },
  { index: 194, id: 99212, raw: { hp: 1000, at: 1500, magicDf: 500 } },
  { index: 195, id: 99213, raw: { at: 500, df: 1500, magicDf: 1000 } },
  { index: 196, id: 99214, raw: { hp: 1000, at: 1000, magicDf: 1000 } },
  { index: 197, id: 99215, raw: { hp: 1500, at: 1500 } },
  { index: 198, id: 99216, raw: { at: 1000, df: 500, magicDf: 1500 } },
  { index: 199, id: 99217, raw: { hp: 1500, at: 1000, df: 500 } },
];

const DETAIL50D_RECORDS = [
  { index: 200, id: 99218, raw: { at: 1500, df: 1000, magicDf: 500 } },
  { index: 201, id: 99219, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 202, id: 99220, raw: { hp: 1000, df: 500, magicDf: 1500 } },
  { index: 203, id: 99221, raw: { hp: 1500, at: 500, df: 500, magicDf: 500 } },
  { index: 204, id: 99222, raw: { hp: 500, at: 1000, df: 1500 } },
  { index: 205, id: 99223, raw: { hp: 500, at: 1500, df: 1000 } },
  { index: 206, id: 99224, raw: { hp: 500, at: 500, df: 1000, magicDf: 1000 } },
  { index: 207, id: 99225, raw: { hp: 1000, at: 1500, df: 1000, magicDf: 500 } },
  { index: 208, id: 99226, raw: { hp: 500, at: 1000, df: 1000, magicDf: 1000 } },
  { index: 209, id: 99227, raw: { hp: 500, at: 1500, df: 500, magicDf: 500 } },
  { index: 210, id: 99228, raw: { hp: 500, at: 1000, df: 1000, magicDf: 1000 } },
  { index: 211, id: 99229, raw: { hp: 500, at: 1500, df: 500, magicDf: 500 } },
  { index: 212, id: 99230, raw: { hp: 1500, at: 1500 } },
  { index: 213, id: 99231, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 214, id: 99232, raw: { hp: 1000, at: 500, df: 1000, magicDf: 1500 } },
  { index: 215, id: 99233, raw: { hp: 500, at: 1500, df: 500, magicDf: 1000 } },
  { index: 216, id: 99234, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 217, id: 99235, raw: { hp: 1500, df: 500, magicDf: 1000 } },
  { index: 218, id: 99236, raw: { at: 1500, df: 1000, magicDf: 500 } },
  { index: 219, id: 99237, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 220, id: 99238, raw: { hp: 1500, at: 1000, df: 500 } },
  { index: 221, id: 99239, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 222, id: 99240, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 223, id: 99241, raw: { hp: 500, at: 1000, df: 1500, magicDf: 500 } },
  { index: 224, id: 99242, raw: { hp: 1500, at: 500, df: 2000 } },
  { index: 225, id: 99243, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 226, id: 99244, raw: { hp: 500, at: 500, magicDf: 2000 } },
  { index: 227, id: 99245, raw: { hp: 500, at: 1500, df: 1000 } },
  { index: 228, id: 99246, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 229, id: 99247, raw: { at: 1000, df: 1000, magicDf: 1000 } },
  { index: 230, id: 99248, raw: { hp: 500, at: 1500, df: 1000, magicDf: 500 } },
  { index: 231, id: 99249, raw: { at: 1500, df: 500, magicDf: 1000 } },
  { index: 232, id: 99250, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 233, id: 99251, raw: { hp: 500, at: 1500, df: 1000, magicDf: 1000 } },
  { index: 234, id: 99252, raw: { hp: 1000, at: 1000, magicDf: 1000 } },
  { index: 235, id: 99253, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 236, id: 99254, raw: { hp: 500, at: 500, df: 1000, magicDf: 1000 } },
  { index: 237, id: 99255, raw: { at: 1500, magicDf: 1500 } },
  { index: 238, id: 99256, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 239, id: 99257, raw: { at: 1000, df: 500, magicDf: 1500 } },
  { index: 240, id: 99258, raw: { hp: 500, at: 1000, df: 1500 } },
  { index: 241, id: 99259, raw: { hp: 500, at: 1000, df: 1500 } },
  { index: 242, id: 99260, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 243, id: 99261, raw: { at: 1500, df: 1000, magicDf: 1000 } },
  { index: 244, id: 99262, raw: { hp: 1500, at: 1000, df: 500 } },
  { index: 245, id: 99263, raw: { at: 1500, df: 1000, magicDf: 500 } },
  { index: 246, id: 99264, raw: { hp: 1000, at: 1500, df: 1000, magicDf: 500 } },
  { index: 247, id: 99265, raw: { at: 1500, df: 1000, magicDf: 500 } },
  { index: 248, id: 99266, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 249, id: 99267, raw: { at: 1000, magicDf: 2000 } },
];

const DETAIL50E_RECORDS = [
  { index: 250, id: 99268, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 251, id: 99269, raw: { at: 1000, df: 500, magicDf: 1500 } },
  { index: 252, id: 99270, raw: { at: 1500, df: 1000, magicDf: 500 } },
  { index: 253, id: 99271, raw: { at: 500, df: 500, magicDf: 2000 } },
  { index: 254, id: 99272, raw: { at: 1500, df: 1500, magicDf: 500 } },
  { index: 255, id: 99273, raw: { hp: 1000, at: 1500, magicDf: 500 } },
  { index: 256, id: 99274, raw: { hp: 500, at: 1000, magicDf: 1500 } },
  { index: 257, id: 99275, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 258, id: 99276, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 259, id: 99277, raw: { at: 1500, df: 500, magicDf: 1000 } },
  { index: 260, id: 99278, raw: { hp: 500, at: 1500, df: 1000 } },
  { index: 261, id: 99279, raw: { at: 1000, df: 1000, magicDf: 1000 } },
  { index: 262, id: 99280, raw: { hp: 1000, at: 1500, df: 500 } },
  { index: 263, id: 99281, raw: { hp: 500, at: 1000, df: 500, magicDf: 2000 } },
  { index: 264, id: 99282, raw: { at: 1500, df: 500, magicDf: 1000 } },
  { index: 265, id: 99283, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 266, id: 99284, raw: { at: 1500, df: 500, magicDf: 1000 } },
  { index: 267, id: 99285, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 268, id: 99286, raw: { hp: 500, at: 1000, df: 500, magicDf: 1000 } },
  { index: 269, id: 99287, raw: { at: 1500, df: 1000, magicDf: 1000 } },
];

const sourceRecords = [
  ...BATCH_RECORDS, ...NEXT_BATCH_RECORDS, ...DETAIL_BATCH_RECORDS,
  ...DETAIL50_RECORDS, ...DETAIL50B_RECORDS, ...DETAIL50C_RECORDS, ...DETAIL50D_RECORDS, ...DETAIL50E_RECORDS,
];
assert.equal(new Set(sourceRecords.map(row => row.id)).size, sourceRecords.length, 'duplicate pinned source ID');
assert.equal(new Set(sourceRecords.map(row => row.index)).size, sourceRecords.length, 'duplicate pinned source index');
const SOURCE_BY_ID = new Map(sourceRecords.map(record => [record.id, record]));
const SOURCE_ID_AT_INDEX = new Map([
  ...sourceRecords.map(record => [record.index, record.id]),
  [14, 15], [15, 16],
  [45, 46], [49, 50],
]);

function exactKeys(object, keys, label) {
  const actual = Object.keys(object).sort();
  assert.deepEqual(actual, [...keys].sort(), label + ': expected [' + keys + '], got [' + actual + ']');
}

function validateBatch(batch, canonicalRows, identities, transformation, expectedRecords, evidencePath) {
  exactKeys(batch, ['schemaVersion', 'source', 'records', 'transformation'], 'batch evidence schema');
  assert.equal(batch.schemaVersion, 1);
  exactKeys(batch.source, Object.keys(BATCH_SOURCE), 'batch source pin keys');
  for (const [key, expected] of Object.entries(BATCH_SOURCE)) {
    assert.equal(batch.source[key], expected, evidencePath + ' batch source pin ' + key);
  }
  assert.deepEqual(batch.transformation, transformation, 'batch normalization contract');
  assert.deepEqual(batch.records.map(row => row.rawRecord.ID), expectedRecords.map(r => r.id), 'batch evidence IDs');
  assert.deepEqual(canonicalRows.map(row => row.heroId), expectedRecords.map(r => r.id), 'batch canonical IDs');

  for (const [position, { index, id, raw }] of expectedRecords.entries()) {
    const evidenceRow = batch.records[position];
    const row = canonicalRows[position];
    const label = 'Hero ' + id + ' ';
    exactKeys(evidenceRow, ['recordIndex', 'recordLocator', 'heroIdentity', 'rawRecord', 'absentFields'], label + 'evidence schema');
    const actualIndex = evidenceRow.recordIndex;
    assert.equal(actualIndex, index, label + 'source index: expected /' + index + '/ID=' + id +
      ', got /' + actualIndex + '/ID=' + (SOURCE_ID_AT_INDEX.get(actualIndex) ?? 'unknown'));
    assert.equal(evidenceRow.recordLocator, SOURCE_PATH + '#/' + index, label + 'source locator');
    assert.equal(evidenceRow.heroIdentity, HERO_IDENTITY + '#heroId=' + id, label + 'registered locator');
    assert.equal(identities.records.filter(r => r.heroId === id).length, 1, label + 'registered endpoint');

    const stats = Object.keys(raw);
    const absent = Object.entries(BATCH_FIELDS).filter(([stat]) => !Object.hasOwn(raw, stat)).map(([, field]) => field);
    assert.deepEqual(evidenceRow.absentFields, absent, label + 'absent fields: expected [' + absent + '], got [' + evidenceRow.absentFields + ']');
    exactKeys(evidenceRow.rawRecord, ['ID', ...stats.map(stat => BATCH_FIELDS[stat])], label + 'source field set');
    exactKeys(row, ['heroId', 'raw', 'base', 'provenance'], label + 'canonical schema');
    exactKeys(row.provenance, ['heroIdentity', 'raw', 'transformation'], label + 'provenance schema');
    exactKeys(row.raw, stats, label + 'raw keys');
    exactKeys(row.base, stats, label + 'base keys');
    exactKeys(row.provenance.raw, stats, label + 'raw pointer keys');

    const record = evidencePath + '#/records/' + position + '/rawRecord/';
    assert.equal(row.provenance.heroIdentity, record + 'ID', label + 'identity pointer');
    assert.equal(row.provenance.transformation, evidencePath + '#/transformation', label + 'normalization pointer');
    for (const stat of stats) {
      const field = BATCH_FIELDS[stat];
      const value = evidenceRow.rawRecord[field];
      assert.ok(Number.isInteger(value), label + field + ' integer');
      assert.equal(value, raw[stat], label + field + ' source value: /' + index + '/' + field + '=' + raw[stat]);
      assert.equal(row.raw[stat], value, label + stat + ' raw value');
      assert.equal(row.base[stat], value / transformation.divisor, label + stat + ' normalized percentage: raw / ' + transformation.divisor);
      assert.equal(row.provenance.raw[stat], record + field,
        label + stat + ' expected ' + record + field + ', got ' + row.provenance.raw[stat]);
    }
  }
}

export async function loadInputs(root = process.cwd()) {
  const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [evidence, lanceEvidence, batchEvidence, nextBatchEvidence, detailBatchEvidence, detail50Evidence, detail50bEvidence, detail50cEvidence, detail50dEvidence, detail50eEvidence, canonical, identities] = await Promise.all(
    [EVIDENCE, LANCE_EVIDENCE, BATCH_EVIDENCE, NEXT_BATCH_EVIDENCE, DETAIL_BATCH_EVIDENCE, DETAIL50_EVIDENCE, DETAIL50B_EVIDENCE, DETAIL50C_EVIDENCE, DETAIL50D_EVIDENCE, DETAIL50E_EVIDENCE, CANONICAL, HERO_IDENTITY].map(readJson),
  );
  return { evidence, lanceEvidence, batchEvidence, nextBatchEvidence, detailBatchEvidence, detail50Evidence, detail50bEvidence, detail50cEvidence, detail50dEvidence, detail50eEvidence, canonical, identities };
}

export function validateHero15SoldierCommandBase({ evidence, lanceEvidence, batchEvidence, nextBatchEvidence, detailBatchEvidence, detail50Evidence, detail50bEvidence, detail50cEvidence, detail50dEvidence, detail50eEvidence, canonical, identities }) {
  assert.equal(evidence.schemaVersion, 1);
  assert.deepEqual(evidence.source, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
    snapshotDate: '2026-09-02T01:45:21Z',
    path: SOURCE_PATH,
    gitBlobSha1: '728daab3370f0c7779449663ea02e638677944d4',
    sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b',
    recordIndex: 14,
    recordLocator: `${SOURCE_PATH}#ID=15`,
  }, 'HeroInfo snapshot or record locator drift');
  assert.deepEqual(evidence.rawRecord, { ID: 15, HPCmd_INI: 1500, MagicDFCmd_INI: 1500 },
    'Only the exact present HeroInfo integers may be preserved');
  assert.deepEqual(evidence.absentFields, ['ATCmd_INI', 'DFCmd_INI'], 'Source absence drift');
  assert.deepEqual(evidence.fieldContract, {
    path: 'data/metadata/dump.cs',
    gitBlobSha1: '201bc8004792d13c52a26afc79f73e5ed8d1c2ac',
    sha256: '15f2030df8a0d3f9363adfe67113b01065eb70166c13a08f04a96d5e5edb2e31',
    message: 'ConfigDataHeroInfo',
    descriptorType: 'int',
    fieldNumbers: { ID: 2, HPCmd_INI: 21, DFCmd_INI: 22, ATCmd_INI: 23, MagicDFCmd_INI: 24 },
  }, 'HeroInfo descriptor drift');

  const heroId = evidence.rawRecord.ID;
  assert.equal(evidence.heroIdentity, `${HERO_IDENTITY}#heroId=${heroId}`);
  assert.equal(identities.records.filter((record) => record.heroId === heroId).length, 1,
    'The selected HeroInfo ID must resolve to exactly one Canonical Hero');
  assert.deepEqual(evidence.claimEvidence, {
    rawValuesAndHeroIdentity: 'A',
    percentageScaleAndTroopMetadata: 'B',
  });
  assert.equal(evidence.productionRuntimeDependency, false);
  assert.deepEqual(evidence.transformationEvidence, {
    commit: 'a490ba76da27095f3ef9dfe6ad66b0450cc7b24d',
    contract: {
      path: 'data/hero-basic-combat-stage4-5.v1.json',
      gitBlobSha1: '0566bfc26c54694f089fd765a9aefbe83208ca41',
      locator: '#semanticGates/id=heroSoldierModifiers',
    },
    validation: {
      path: 'data/validation/hero-basic-combat-stage4-5-summary.v1.json',
      gitBlobSha1: '1ea45f081238ff41995c4e444bc6f953c73c5e64',
      locator: '#semanticGates/id=heroSoldierModifiers',
    },
    producer: {
      path: 'scripts/prepare_hero_basic_combat_stage45.cjs',
      gitBlobSha1: '5e998a5621950072ed59440a20de551b8b51e676',
      locator: '#soldierModifiers',
    },
    comparison: {
      path: 'data/generated/hero-basic-combat.v1.json',
      gitBlobSha1: '01246ee5da8e988f0e95b6a29d20e6e5caa2c1e6',
      locator: '#heroId=15/soldierModifiers',
      raw: { hp: 1500, at: 0, df: 0, magicDf: 1500 },
      base: { hp: 15, at: 0, df: 0, magicDf: 15 },
    },
    rule: 'raw / 100 = percent',
    appliesTo: 'Hero-owned troop stat base metadata',
  }, 'Predecessor scale, scope, or provenance drift');

  const raw = Object.fromEntries(Object.entries(SOURCE_FIELDS).map(([key, field]) => [key, evidence.rawRecord[field]]));
  const base = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, value / 100]));
  const locators = Object.fromEntries(Object.entries(SOURCE_FIELDS).map(([key, field]) => [key, `${EVIDENCE}#rawRecord/${field}`]));
  const lance = lanceEvidence;
  assert.deepEqual(lance.source, {...evidence.source, recordIndex:15, recordLocator:SOURCE_PATH + '#/15'}, 'Lance base HeroInfo provenance');
  assert.equal(lance.schemaVersion, 1);
  assert.deepEqual(lance.rawRecord, { ID:16, HPCmd_INI:1000, ATCmd_INI:500, DFCmd_INI:1000 }, 'Lance explicit base fields');
  assert.deepEqual(lance.absentFields, ['MagicDFCmd_INI'], 'Lance absent base magic defense');
  assert.equal(identities.records.filter(row => row.heroId === lance.rawRecord.ID).length, 1);
  assert.deepEqual(lance.transformation, {commit:'57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff',
    path:'data/contracts/hero-soldier-command-base.v1.json',gitBlobSha1:'e7f2546945db23d5cc23c7707645100acc10c52f',
    locator:'#projection/normalization',divisor:100}, 'Lance base percentage contract');
  const fields = Object.entries({hp:'HPCmd_INI', at:'ATCmd_INI', df:'DFCmd_INI'});
  const lanceRaw = Object.fromEntries(fields.map(([stat, field]) => [stat,lance.rawRecord[field]]));
  const lanceRow = {heroId:lance.rawRecord.ID, raw:lanceRaw,
    base:Object.fromEntries(Object.entries(lanceRaw).map(([stat,value]) => [stat,value/lance.transformation.divisor])),
    provenance:{raw:Object.fromEntries(fields.map(([stat,field]) => [stat,LANCE_EVIDENCE+'#rawRecord/'+field])),
      heroIdentity:LANCE_EVIDENCE+'#rawRecord/ID',transformation:LANCE_EVIDENCE+'#transformation'}};
  assert.ok(Array.isArray(canonical.records), 'canonical records array');
  const ids = canonical.records.map((row, index) => {
    assert.ok(row && Object.hasOwn(row, 'heroId'), 'missing canonical heroId at records[' + index + ']');
    return row.heroId;
  });
  const groups = [
    { name: '#399', records: BATCH_RECORDS },
    { name: '#400', records: NEXT_BATCH_RECORDS },
    { name: '#401', records: DETAIL_BATCH_RECORDS },
    { name: 'detail50', records: DETAIL50_RECORDS },
    { name: 'detail50b', records: DETAIL50B_RECORDS },
    { name: 'detail50c', records: DETAIL50C_RECORDS },
    { name: 'detail50d', records: DETAIL50D_RECORDS },
    { name: 'detail50e', records: DETAIL50E_RECORDS },
  ];
  const expectedIds = [heroId, lance.rawRecord.ID, ...groups.flatMap(group => group.records.map(row => row.id))];
  assert.equal(new Set(ids).size, ids.length, 'duplicate canonical heroId');
  if (ids.length < expectedIds.length) {
    for (const group of groups) {
      for (const { id } of group.records) {
        const index = expectedIds.indexOf(id);
        assert.ok(ids.includes(id), 'missing ' + group.name + ' canonical row for Hero ' + id +
          '; records[' + index + '] got heroId=' + ids[index]);
      }
    }
  }
  assert.equal(ids.length, expectedIds.length, 'canonical record count');
  const nextStart = 2 + BATCH_RECORDS.length;
  const detailStart = nextStart + NEXT_BATCH_RECORDS.length;
  function checkOrder(index) {
    assert.equal(ids[index], expectedIds[index], 'canonical records[' + index + '] expected heroId=' +
      expectedIds[index] + ', got heroId=' + ids[index]);
  }
  for (let index = 0; index < detailStart; index++) checkOrder(index);
  const batchRows = canonical.records.slice(2, nextStart);
  const nextRows = canonical.records.slice(nextStart, detailStart);
  const detail50Start = detailStart + DETAIL_BATCH_RECORDS.length;
  const detailRows = canonical.records.slice(detailStart, detail50Start);
  const detail50bStart = detail50Start + DETAIL50_RECORDS.length;
  const detail50Rows = canonical.records.slice(detail50Start, detail50bStart);
  const detail50cStart = detail50bStart + DETAIL50B_RECORDS.length;
  const detail50bRows = canonical.records.slice(detail50bStart, detail50cStart);
  const detail50dStart = detail50cStart + DETAIL50C_RECORDS.length;
  const detail50cRows = canonical.records.slice(detail50cStart, detail50dStart);
  const detail50eStart = detail50dStart + DETAIL50D_RECORDS.length;
  const detail50dRows = canonical.records.slice(detail50dStart, detail50eStart);
  const detail50eRows = canonical.records.slice(detail50eStart);
  validateBatch(batchEvidence, batchRows, identities, lance.transformation, BATCH_RECORDS, BATCH_EVIDENCE);
  validateBatch(nextBatchEvidence, nextRows, identities, lance.transformation, NEXT_BATCH_RECORDS, NEXT_BATCH_EVIDENCE);
  // A canonical-only move crosses an evidence boundary. Report the first
  // admission mismatch, even if the moved row has valid source data.
  const details = [
    [detailBatchEvidence, detailRows, DETAIL_BATCH_EVIDENCE, detailStart],
    [detail50Evidence, detail50Rows, DETAIL50_EVIDENCE, detail50Start],
    [detail50bEvidence, detail50bRows, DETAIL50B_EVIDENCE, detail50bStart],
    [detail50cEvidence, detail50cRows, DETAIL50C_EVIDENCE, detail50cStart],
    [detail50dEvidence, detail50dRows, DETAIL50D_EVIDENCE, detail50dStart],
  ];
  for (const [batch, rows, path, start] of details) {
    const sources = rows.map(({ heroId }, position) => {
      if (batch.records[position]?.rawRecord.ID !== heroId) {
        checkOrder(start + position);
      }
      const source = SOURCE_BY_ID.get(heroId);
      assert.ok(source, 'unrecognized source Hero ' + heroId);
      return source;
    });
    validateBatch(batch, rows, identities, lance.transformation, sources, path);
  }
  // Check every remaining canonical slot before inspecting evidence for the final batch.
  for (let index = detailStart; index < ids.length; index++) checkOrder(index);
  validateBatch(detail50eEvidence, detail50eRows, identities, lance.transformation, DETAIL50E_RECORDS, DETAIL50E_EVIDENCE);
  assert.deepEqual(canonical, {
    schemaVersion: 1,
    scope: 'Hero-owned troop base modifier metadata for the admitted heroes. Copy explicit HeroInfo integers and divide by 100 without rounding to express percentages. Absent fields have no admitted value.',
    records: [{ heroId, raw, base, provenance: {
      raw: locators,
      heroIdentity: `${EVIDENCE}#rawRecord/ID`,
      transformation: `${EVIDENCE}#transformationEvidence`,
    } }, lanceRow, ...batchRows, ...nextRows, ...detailRows, ...detail50Rows, ...detail50bRows, ...detail50cRows, ...detail50dRows, ...detail50eRows],
  }, 'Canonical must preserve and normalize the original Hero 15 and 16 rows and owner schema');
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('tools/validate-hero-15-soldier-command-base.mjs')) {
  const inputs = await loadInputs();
  validateHero15SoldierCommandBase(inputs);
  console.log(`Hero Soldier Command base validation: PASS (${inputs.canonical.records.length} heroes)`);
}
