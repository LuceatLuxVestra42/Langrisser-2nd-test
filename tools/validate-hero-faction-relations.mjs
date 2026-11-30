import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const evidencePath = 'evidence/source/hero-faction.v1.json';
const hero15EvidencePath = 'evidence/source/hero-faction-hero15.v1.json';
const relationPath = 'canonical/hero-faction-relations.v1.json';
const heroIdentityPath = 'canonical/hero-identities.v1.json';
const factionIdentityPath = 'canonical/faction-identities.v1.json';
const expectedByHero = new Map([
  [1, [1, 2]], [3, [2]], [4, [1, 2, 11]], [5, [1, 2, 6]], [6, [4, 7]], [7, [4, 5, 11]],
  [8, [5, 6]], [10, [1, 2]], [11, [2, 6, 8]], [12, [1, 2, 4]], [13, [2, 4]], [14, [2, 6, 8]],
  [25, [4, 5, 7]], [26, [3, 6, 7]], [27, [1, 3, 8]], [28, [5, 8, 11]],
  [32, [4, 7]], [52, [6, 8, 9]], [53, [7, 9]], [55, [1, 9]], [60, [1, 8, 9]], [67, [5, 8]],
]);
const expectedEvidenceByHero = new Map([
  [1, [1, 2]],
  [3, [2]],
  [4, [1, 2, 11]],
  [5, [1, 2, 6]],
  [6, [4, 7]],
  [7, [4, 5, 11]],
  [8, [5, 6]],
  [9, [5, 11]],
  [10, [1, 2]],
  [11, [2, 6, 8]],
  [12, [1, 2, 4]],
  [13, [2, 4]],
  [14, [2, 6, 8]],
  [25, [4, 5, 7]],
  [26, [3, 6, 7]],
  [27, [1, 3, 8]],
  [28, [5, 8, 11]],
  [29, [1, 3, 6]],
  [32, [4, 7]],
  [33, [3, 6]],
  [37, [3, 8, 11]],
  [40, [3]],
  [52, [6, 8, 9]],
  [53, [7, 9]],
  [55, [1, 9]],
  [56, [1, 9]],
  [60, [1, 8, 9]],
  [67, [5, 8]],
  [89, [2, 6, 11]],
  [17, [4, 5, 7]], [18, [4, 7]], [20, [4, 5, 6]], [21, [4, 7]], [30, [3, 6]],
  [58, [7, 9]], [59, [5, 11]], [61, [1, 9, 11]], [62, [8, 9]], [63, [7, 9, 11]],
  [64, [8, 9]], [65, [8, 9]], [66, [6, 8, 9]], [87, [2, 4, 5]], [88, [2, 3, 7]],
  [91, [4, 6]], [92, [2, 3, 11]], [93, [7, 9]],
  [94, [2, 3, 11]], [95, [2, 8, 9]], [96, [2, 6, 9]],
  [97, [2, 7]], [98, [4, 5, 8]], [99, [4, 7]],
  [100, [4, 6, 11]], [101, [2, 4]], [102, [9, 11]],
  [103, [8, 11]], [104, [4, 5]], [105, [9, 11]],
  [106, [5, 8, 9]], [108, [5, 11]], [109, [2, 6]],
  [99161, [3, 5, 11]], [99163, [5, 9, 11]], [99164, [2, 8, 9]],
  [99165, [6, 9, 11]], [99166, [1, 5, 11]], [99167, [1, 8, 9]],
  [99171, [1, 6, 11]], [99172, [7, 9, 11]], [99173, [4, 7, 9]],
  [99174, [3, 7, 11]], [99175, [3, 9, 11]], [99176, [2, 4, 7]],
  [34, [3, 8]], [36, [3, 8]], [99177, [6, 7, 11]],
  [99178, [3, 6, 11]], [99179, [3, 7, 8]], [99180, [3, 8, 9]],
  [99182, [1, 2, 9]], [99183, [7, 8, 9]], [99184, [1, 2, 11]],
  [99185, [7, 9, 11]], [99188, [4, 5, 11]], [99189, [3, 7, 8]],
  [99192, [3, 6, 7]], [99198, [3, 7, 11]], [99199, [7, 9, 11]],
  [99203, [6, 8, 9]], [99204, [5, 8, 11]], [99205, [3, 9, 11]],
  [99206, [8, 9, 11]], [99207, [1, 2, 9]], [99208, [1, 6, 11]],
  [99212, [5, 9, 11]], [99213, [2, 8, 9]], [99214, [2, 7, 9]],
  [99215, [4, 7, 8]], [99216, [2, 6, 8]], [99217, [2, 7, 8]],
  [99218, [8, 9, 11]], [99219, [3, 9, 11]], [99220, [4, 6, 11]],
  [99221, [7, 8, 9]], [99227, [6, 7, 8]], [99228, [2, 5, 9]],
  [99229, [2, 6, 9]], [99230, [4, 7, 8]], [99231, [2, 6, 9]],
  [99233, [1, 2, 9]], [99234, [2, 8, 9]], [99238, [2, 3, 6]],
  [99239, [2, 3, 6]], [99241, [2, 7, 8]], [99243, [5, 8, 11]],
  [99244, [5, 7, 9]], [99249, [3, 6, 8]], [99250, [3, 8, 9]],
  [99252, [2, 7, 9]], [99253, [5, 9, 11]], [99254, [2, 7, 8]],
  [99255, [2, 5, 8]], [99259, [4, 6, 9]],
  [31, [3, 6, 11]], [38, [3, 7]], [39, [5, 8]], [49, [4, 5]],
  [51, [6, 9]], [54, [5, 9]], [57, [7, 9]],
  [19, [2, 8]], [22, [2, 3, 11]], [23, [4, 8]], [24, [2, 7]], [41, [3, 8]],
  [42, [3, 7]], [43, [4, 6]], [44, [4, 8]], [45, [2]], [47, [4, 7]], [48, [2]],
  [99232, [2, 6, 11]], [99237, [3, 9, 11]], [99242, [4, 5, 9]], [99248, [3, 5, 9]],
  [99251, [5, 8, 11]], [99260, [5, 8, 9]], [99261, [3, 9, 11]],
  [99262, [2, 4, 8]], [99263, [3, 4, 7]], [99265, [3, 5, 8]],
  [99266, [2, 8, 9]], [99270, [1, 2, 8]], [99271, [1, 3, 6]],
  [99272, [5, 7, 8]], [99274, [2, 3, 7]], [99275, [3, 8, 11]],
  [99282, [7, 8, 9]], [99283, [6, 7, 11]],
  [69, [1, 2, 10]], [110, [1, 4, 12]], [132, [10, 11, 12]],
  [99197, [5, 10, 11]], [99264, [2, 5, 12]],
  [70, [6, 8, 10]], [71, [5, 9, 10]], [72, [3, 4, 10]],
  [73, [4, 7, 10]], [74, [6, 9, 10]], [75, [3, 6, 10]],
  [76, [5, 7, 10]], [77, [1, 3, 10]], [78, [5, 8, 10]],
  [79, [1, 4, 10]], [80, [4, 6, 10]], [81, [4, 6, 10]],
  [82, [1, 10, 11]], [83, [3, 8, 10]], [84, [7, 9, 10]],
  [85, [4, 5, 10]], [86, [2, 8, 10]], [131, [4, 8, 10]],
  [133, [1, 10, 11]], [134, [5, 10, 12]], [135, [5, 10, 12]],
  [136, [5, 8, 10]], [137, [1, 9, 10]], [138, [8, 9, 10]],
  [139, [9, 10]], [140, [1, 9, 10]], [141, [5, 10, 11]],
  [142, [7, 10]], [143, [1, 9, 10]], [144, [1, 6, 10]],
  [145, [1, 10]], [146, [4, 7, 10]], [147, [1, 10, 11]],
  [148, [7, 10]], [99194, [7, 8, 10]], [99195, [1, 9, 10]],
  [99196, [2, 6, 10]], [99200, [6, 9, 10]], [99201, [2, 6, 10]],
  [99202, [4, 7, 10]], [99209, [1, 5, 10]], [99210, [7, 10, 11]],
  [99211, [1, 2, 10]], [99222, [9, 10, 11]], [99223, [1, 10, 11]],
  [99224, [7, 9, 10]], [99235, [1, 7, 10]], [99236, [1, 8, 10]],
  [99245, [6, 8, 10]], [99246, [6, 10, 11]],
  [35, [2, 10]], [111, [4, 12]], [112, [3, 7, 12]],
  [113, [2, 3, 12]], [114, [2, 12]], [115, [2, 6, 12]],
  [116, [2, 12]], [118, [4, 12]], [119, [4, 6, 12]],
  [120, [4, 7, 12]], [121, [8, 12]], [122, [4, 7, 12]],
  [123, [4, 12]], [124, [4, 6, 12]], [125, [5, 6, 12]],
  [126, [5, 12]], [127, [5, 12]], [129, [5, 11, 12]],
  [130, [2, 12]], [99162, [8, 12]], [99168, [1, 2, 12]],
  [99169, [5, 12]], [99170, [1, 7, 12]], [99181, [5, 8, 12]],
  [99186, [1, 11, 12]], [99187, [5, 6, 12]], [99190, [5, 9, 12]],
  [99191, [2, 7, 12]], [99193, [4, 7, 12]], [99225, [4, 7, 10]],
  [99226, [4, 11, 12]], [99240, [3, 11, 12]], [99247, [1, 8, 10]],
  [99256, [2, 6, 10]], [99257, [1, 6, 10]], [99258, [1, 9, 10]],
  [99267, [1, 2, 10]], [99268, [8, 9, 10]], [99269, [6, 7, 10]],
  [99273, [5, 8, 12]], [99276, [6, 8, 10]], [99277, [1, 10, 12]],
  [99278, [8, 10, 12]], [99279, [5, 8, 12]], [99280, [4, 5, 12]],
  [99281, [6, 9, 12]], [99284, [5, 10, 12]], [99285, [1, 10, 12]],
  [99286, [7, 9, 10]], [99287, [5, 11, 12]],
]);
// Hero ID, Faction ID, HeroTagInfo row, RelatedHeros_ID offset in the pinned CN source.
const batchMemberships = [
  [17, 4, 3, 6], [17, 5, 4, 4], [17, 7, 6, 4],
  [18, 4, 3, 7], [18, 7, 6, 8],
  [20, 4, 3, 14], [20, 5, 4, 5], [20, 6, 5, 10],
  [21, 4, 3, 8], [21, 7, 6, 7],
  [30, 3, 2, 3], [30, 6, 5, 9],
  [58, 7, 6, 15], [58, 9, 8, 11],
  [59, 5, 4, 11], [59, 11, 10, 7],
  [61, 1, 0, 12], [61, 9, 8, 9], [61, 11, 10, 6],
  [62, 8, 7, 19], [62, 9, 8, 14],
  [63, 7, 6, 18], [63, 9, 8, 15], [63, 11, 10, 11],
  [64, 8, 7, 21], [64, 9, 8, 18],
  [65, 8, 7, 20], [65, 9, 8, 17],
  [66, 6, 5, 18], [66, 8, 7, 15], [66, 9, 8, 12],
  [87, 2, 1, 21], [87, 4, 3, 22], [87, 5, 4, 14],
  [88, 2, 1, 17], [88, 3, 2, 15], [88, 7, 6, 16],
  [91, 4, 3, 23], [91, 6, 5, 20],
  [92, 2, 1, 22], [92, 3, 2, 17], [92, 11, 10, 12],
  [93, 7, 6, 19], [93, 9, 8, 16],
  [94, 2, 1, 23], [94, 3, 2, 18], [94, 11, 10, 13],
  [95, 2, 1, 24], [95, 8, 7, 22], [95, 9, 8, 19],
  [96, 2, 1, 29], [96, 6, 5, 24], [96, 9, 8, 21],
  [97, 2, 1, 25], [97, 7, 6, 21],
  [98, 4, 3, 33], [98, 5, 4, 22], [98, 8, 7, 29],
  [99, 4, 3, 30], [99, 7, 6, 23],
  [100, 4, 3, 29], [100, 6, 5, 25], [100, 11, 10, 18],
  [101, 2, 1, 28], [101, 4, 3, 27],
  [102, 9, 8, 20], [102, 11, 10, 17],
  [103, 8, 7, 24], [103, 11, 10, 14],
  [104, 4, 3, 37], [104, 5, 4, 28],
  [105, 9, 8, 26], [105, 11, 10, 22],
  [106, 5, 4, 27], [106, 8, 7, 30], [106, 9, 8, 27],
  [108, 5, 4, 23], [108, 11, 10, 19],
  [109, 2, 1, 32], [109, 6, 5, 26],
  [99161, 3, 2, 23], [99161, 5, 4, 25], [99161, 11, 10, 20],
  [99163, 5, 4, 29], [99163, 9, 8, 28], [99163, 11, 10, 23],
  [99164, 2, 1, 33], [99164, 8, 7, 32], [99164, 9, 8, 29],
  [99165, 6, 5, 29], [99165, 9, 8, 30], [99165, 11, 10, 24],
  [99166, 1, 0, 20], [99166, 5, 4, 30], [99166, 11, 10, 25],
  [99167, 1, 0, 24], [99167, 8, 7, 33], [99167, 9, 8, 31],
  [99171, 1, 0, 23], [99171, 6, 5, 30], [99171, 11, 10, 26],
  [99172, 7, 6, 28], [99172, 9, 8, 32], [99172, 11, 10, 28],
  [99173, 4, 3, 38], [99173, 7, 6, 29], [99173, 9, 8, 33],
  [99174, 3, 2, 24], [99174, 7, 6, 32], [99174, 11, 10, 30],
  [99175, 3, 2, 25], [99175, 9, 8, 34], [99175, 11, 10, 31],
  [99176, 2, 1, 36], [99176, 4, 3, 40], [99176, 7, 6, 33],
  [34, 3, 2, 6], [34, 8, 7, 6],
  [36, 3, 2, 7], [36, 8, 7, 7],
  [99177, 6, 5, 31], [99177, 7, 6, 34], [99177, 11, 10, 32],
  [99178, 3, 2, 26], [99178, 6, 5, 32], [99178, 11, 10, 33],
  [99179, 3, 2, 27], [99179, 7, 6, 35], [99179, 8, 7, 34],
  [99180, 3, 2, 28], [99180, 8, 7, 35], [99180, 9, 8, 35],
  [99182, 1, 0, 26], [99182, 2, 1, 37], [99182, 9, 8, 36],
  [99183, 7, 6, 36], [99183, 8, 7, 37], [99183, 9, 8, 37],
  [99184, 1, 0, 30], [99184, 2, 1, 38], [99184, 11, 10, 34],
  [99185, 7, 6, 37], [99185, 9, 8, 39], [99185, 11, 10, 35],
  [99188, 4, 3, 41], [99188, 5, 4, 35], [99188, 11, 10, 37],
  [99189, 3, 2, 29], [99189, 7, 6, 38], [99189, 8, 7, 38],
  [99192, 3, 2, 30], [99192, 6, 5, 35], [99192, 7, 6, 40],
  [99198, 3, 2, 31], [99198, 7, 6, 43], [99198, 11, 10, 39],
  [99199, 7, 6, 44], [99199, 9, 8, 42], [99199, 11, 10, 40],
  [99203, 6, 5, 39], [99203, 8, 7, 40], [99203, 9, 8, 44],
  [99204, 5, 4, 38], [99204, 8, 7, 41], [99204, 11, 10, 41],
  [99205, 3, 2, 32], [99205, 9, 8, 45], [99205, 11, 10, 42],
  [99206, 8, 7, 42], [99206, 9, 8, 46], [99206, 11, 10, 43],
  [99207, 1, 0, 33], [99207, 2, 1, 42], [99207, 9, 8, 47],
  [99208, 1, 0, 34], [99208, 6, 5, 40], [99208, 11, 10, 44],
  [99212, 5, 4, 40], [99212, 9, 8, 48], [99212, 11, 10, 46],
  [99213, 2, 1, 44], [99213, 8, 7, 43], [99213, 9, 8, 49],
  [99214, 2, 1, 45], [99214, 7, 6, 47], [99214, 9, 8, 50],
  [99215, 4, 3, 44], [99215, 7, 6, 48], [99215, 8, 7, 44],
  [99216, 2, 1, 46], [99216, 6, 5, 41], [99216, 8, 7, 45],
  [99217, 2, 1, 47], [99217, 7, 6, 49], [99217, 8, 7, 46],
  [99218, 8, 7, 47], [99218, 9, 8, 51], [99218, 11, 10, 47],
  [99219, 3, 2, 33], [99219, 9, 8, 52], [99219, 11, 10, 48],
  [99220, 4, 3, 45], [99220, 6, 5, 42], [99220, 11, 10, 49],
  [99221, 7, 6, 50], [99221, 8, 7, 48], [99221, 9, 8, 53],
  [99227, 6, 5, 43], [99227, 7, 6, 53], [99227, 8, 7, 49],
  [99228, 2, 1, 48], [99228, 5, 4, 41], [99228, 9, 8, 56],
  [99229, 2, 1, 49], [99229, 6, 5, 44], [99229, 9, 8, 57],
  [99230, 4, 3, 48], [99230, 7, 6, 54], [99230, 8, 7, 50],
  [99231, 2, 1, 50], [99231, 6, 5, 45], [99231, 9, 8, 58],
  [99233, 1, 0, 38], [99233, 2, 1, 52], [99233, 9, 8, 59],
  [99234, 2, 1, 53], [99234, 8, 7, 51], [99234, 9, 8, 60],
  [99238, 2, 1, 54], [99238, 3, 2, 35], [99238, 6, 5, 47],
  [99239, 2, 1, 55], [99239, 3, 2, 36], [99239, 6, 5, 48],
  [99241, 2, 1, 56], [99241, 7, 6, 56], [99241, 8, 7, 53],
  [99243, 5, 4, 43], [99243, 8, 7, 54], [99243, 11, 10, 56],
  [99244, 5, 4, 44], [99244, 7, 6, 57], [99244, 9, 8, 63],
  [99249, 3, 2, 39], [99249, 6, 5, 51], [99249, 8, 7, 57],
  [99250, 3, 2, 40], [99250, 8, 7, 58], [99250, 9, 8, 65],
  [99252, 2, 1, 57], [99252, 7, 6, 58], [99252, 9, 8, 66],
  [99253, 5, 4, 47], [99253, 9, 8, 67], [99253, 11, 10, 59],
  [99254, 2, 1, 58], [99254, 7, 6, 59], [99254, 8, 7, 60],
  [99255, 2, 1, 59], [99255, 5, 4, 48], [99255, 8, 7, 61],
  [99259, 4, 3, 50], [99259, 6, 5, 54], [99259, 9, 8, 69],
  [31, 3, 2, 4], [31, 6, 5, 8], [31, 11, 10, 0],
  [38, 3, 2, 13], [38, 7, 6, 12],
  [39, 5, 4, 7], [39, 8, 7, 4],
  [49, 4, 3, 9], [49, 5, 4, 6],
  [51, 6, 5, 12], [51, 9, 8, 0],
  [54, 5, 4, 9], [54, 9, 8, 3],
  [57, 7, 6, 14], [57, 9, 8, 10],
  [19, 2, 1, 10], [19, 8, 7, 10],
  [22, 2, 1, 11], [22, 3, 2, 8], [22, 11, 10, 3],
  [23, 4, 3, 10], [23, 8, 7, 8],
  [24, 2, 1, 12], [24, 7, 6, 6],
  [41, 3, 2, 10], [41, 8, 7, 9],
  [42, 3, 2, 11], [42, 7, 6, 5],
  [43, 4, 3, 11], [43, 6, 5, 11],
  [44, 4, 3, 12], [44, 8, 7, 11],
  [45, 2, 1, 14],
  [47, 4, 3, 13], [47, 7, 6, 10],
  [48, 2, 1, 13],
  [99232, 2, 1, 51], [99232, 6, 5, 46], [99232, 11, 10, 53],
  [99237, 3, 2, 34], [99237, 9, 8, 61], [99237, 11, 10, 54],
  [99242, 4, 3, 49], [99242, 5, 4, 42], [99242, 9, 8, 62],
  [99248, 3, 2, 38], [99248, 5, 4, 45], [99248, 9, 8, 64],
  [99251, 5, 4, 46], [99251, 8, 7, 59], [99251, 11, 10, 58],
  [99260, 5, 4, 49], [99260, 8, 7, 62], [99260, 9, 8, 70],
  [99261, 3, 2, 41], [99261, 9, 8, 71], [99261, 11, 10, 60],
  [99262, 2, 1, 61], [99262, 4, 3, 51], [99262, 8, 7, 63],
  [99263, 3, 2, 42], [99263, 4, 3, 52], [99263, 7, 6, 60],
  [99265, 3, 2, 43], [99265, 5, 4, 51], [99265, 8, 7, 64],
  [99266, 2, 1, 63], [99266, 8, 7, 65], [99266, 9, 8, 72],
  [99270, 1, 0, 45], [99270, 2, 1, 65], [99270, 8, 7, 67],
  [99271, 1, 0, 46], [99271, 3, 2, 44], [99271, 6, 5, 56],
  [99272, 5, 4, 52], [99272, 7, 6, 62], [99272, 8, 7, 68],
  [99274, 2, 1, 66], [99274, 3, 2, 45], [99274, 7, 6, 63],
  [99275, 3, 2, 46], [99275, 8, 7, 70], [99275, 11, 10, 61],
  [99282, 7, 6, 64], [99282, 8, 7, 74], [99282, 9, 8, 75],
  [99283, 6, 5, 59], [99283, 7, 6, 65], [99283, 11, 10, 62],
  [69, 1, 0, 10], [69, 2, 1, 15], [69, 10, 9, 0],
  [110, 1, 0, 16], [110, 4, 3, 24], [110, 12, 11, 0],
  [132, 10, 9, 20], [132, 11, 10, 16], [132, 12, 11, 4],
  [99197, 5, 4, 37], [99197, 10, 9, 40], [99197, 11, 10, 38],
  [99264, 2, 1, 62], [99264, 5, 4, 50], [99264, 12, 11, 34],
  [70, 6, 5, 15], [70, 8, 7, 13], [70, 10, 9, 1],
  [71, 5, 4, 10], [71, 9, 8, 7], [71, 10, 9, 5],
  [72, 3, 2, 14], [72, 4, 3, 17], [72, 10, 9, 4],
  [73, 4, 3, 16], [73, 7, 6, 13], [73, 10, 9, 3],
  [74, 6, 5, 14], [74, 9, 8, 6], [74, 10, 9, 2],
  [75, 3, 2, 20], [75, 6, 5, 21], [75, 10, 9, 17],
  [76, 5, 4, 15], [76, 7, 6, 20], [76, 10, 9, 18],
  [77, 1, 0, 15], [77, 3, 2, 19], [77, 10, 9, 16],
  [78, 5, 4, 16], [78, 8, 7, 23], [78, 10, 9, 15],
  [79, 1, 0, 13], [79, 4, 3, 18], [79, 10, 9, 7],
  [80, 4, 3, 19], [80, 6, 5, 16], [80, 10, 9, 8],
  [81, 4, 3, 20], [81, 6, 5, 17], [81, 10, 9, 9],
  [82, 1, 0, 14], [82, 10, 9, 10], [82, 11, 10, 10],
  [83, 3, 2, 16], [83, 8, 7, 17], [83, 10, 9, 11],
  [84, 7, 6, 17], [84, 9, 8, 13], [84, 10, 9, 12],
  [85, 4, 3, 21], [85, 5, 4, 13], [85, 10, 9, 13],
  [86, 2, 1, 19], [86, 8, 7, 18], [86, 10, 9, 14],
  [131, 4, 3, 26], [131, 8, 7, 25], [131, 10, 9, 21],
  [133, 1, 0, 17], [133, 10, 9, 19], [133, 11, 10, 15],
  [134, 5, 4, 21], [134, 10, 9, 24], [134, 12, 11, 10],
  [135, 5, 4, 19], [135, 10, 9, 22], [135, 12, 11, 9],
  [136, 5, 4, 20], [136, 8, 7, 27], [136, 10, 9, 23],
  [137, 1, 0, 18], [137, 9, 8, 22], [137, 10, 9, 25],
  [138, 8, 7, 28], [138, 9, 8, 23], [138, 10, 9, 26],
  [139, 9, 8, 24], [139, 10, 9, 27],
  [140, 1, 0, 19], [140, 9, 8, 25], [140, 10, 9, 28],
  [141, 5, 4, 26], [141, 10, 9, 29], [141, 11, 10, 21],
  [142, 7, 6, 26], [142, 10, 9, 30],
  [143, 1, 0, 27], [143, 9, 8, 38], [143, 10, 9, 34],
  [144, 1, 0, 28], [144, 6, 5, 33], [144, 10, 9, 35],
  [145, 1, 0, 29], [145, 10, 9, 36],
  [146, 4, 3, 39], [146, 7, 6, 30], [146, 10, 9, 31],
  [147, 1, 0, 25], [147, 10, 9, 32], [147, 11, 10, 29],
  [148, 7, 6, 31], [148, 10, 9, 33],
  [99194, 7, 6, 42], [99194, 8, 7, 39], [99194, 10, 9, 37],
  [99195, 1, 0, 32], [99195, 9, 8, 41], [99195, 10, 9, 38],
  [99196, 2, 1, 40], [99196, 6, 5, 36], [99196, 10, 9, 39],
  [99200, 6, 5, 37], [99200, 9, 8, 43], [99200, 10, 9, 41],
  [99201, 2, 1, 41], [99201, 6, 5, 38], [99201, 10, 9, 42],
  [99202, 4, 3, 43], [99202, 7, 6, 45], [99202, 10, 9, 43],
  [99209, 1, 0, 35], [99209, 5, 4, 39], [99209, 10, 9, 44],
  [99210, 7, 6, 46], [99210, 10, 9, 45], [99210, 11, 10, 45],
  [99211, 1, 0, 36], [99211, 2, 1, 43], [99211, 10, 9, 46],
  [99222, 9, 8, 54], [99222, 10, 9, 47], [99222, 11, 10, 50],
  [99223, 1, 0, 37], [99223, 10, 9, 48], [99223, 11, 10, 51],
  [99224, 7, 6, 51], [99224, 9, 8, 55], [99224, 10, 9, 49],
  [99235, 1, 0, 39], [99235, 7, 6, 55], [99235, 10, 9, 51],
  [99236, 1, 0, 40], [99236, 8, 7, 52], [99236, 10, 9, 52],
  [99245, 6, 5, 49], [99245, 8, 7, 55], [99245, 10, 9, 53],
  [99246, 6, 5, 50], [99246, 10, 9, 54], [99246, 11, 10, 57],
  [35, 2, 1, 16], [35, 10, 9, 6],
  [111, 4, 3, 25], [111, 12, 11, 1],
  [112, 3, 2, 22], [112, 7, 6, 25], [112, 12, 11, 15],
  [113, 2, 1, 30], [113, 3, 2, 21], [113, 12, 11, 11],
  [114, 2, 1, 31], [114, 12, 11, 12],
  [115, 2, 1, 26], [115, 6, 5, 23], [115, 12, 11, 5],
  [116, 2, 1, 27], [116, 12, 11, 6],
  [118, 4, 3, 34], [118, 12, 11, 17],
  [119, 4, 3, 35], [119, 6, 5, 27], [119, 12, 11, 18],
  [120, 4, 3, 28], [120, 7, 6, 22], [120, 12, 11, 7],
  [121, 8, 7, 26], [121, 12, 11, 8],
  [122, 4, 3, 31], [122, 7, 6, 24], [122, 12, 11, 13],
  [123, 4, 3, 32], [123, 12, 11, 14],
  [124, 4, 3, 36], [124, 6, 5, 28], [124, 12, 11, 19],
  [125, 5, 4, 17], [125, 6, 5, 22], [125, 12, 11, 2],
  [126, 5, 4, 24], [126, 12, 11, 16],
  [127, 5, 4, 18], [127, 12, 11, 3],
  [129, 5, 4, 32], [129, 11, 10, 27], [129, 12, 11, 24],
  [130, 2, 1, 35], [130, 12, 11, 25],
  [99162, 8, 7, 31], [99162, 12, 11, 20],
  [99168, 1, 0, 21], [99168, 2, 1, 34], [99168, 12, 11, 21],
  [99169, 5, 4, 31], [99169, 12, 11, 22],
  [99170, 1, 0, 22], [99170, 7, 6, 27], [99170, 12, 11, 23],
  [99181, 5, 4, 33], [99181, 8, 7, 36], [99181, 12, 11, 26],
  [99186, 1, 0, 31], [99186, 11, 10, 36], [99186, 12, 11, 27],
  [99187, 5, 4, 34], [99187, 6, 5, 34], [99187, 12, 11, 28],
  [99190, 5, 4, 36], [99190, 9, 8, 40], [99190, 12, 11, 29],
  [99191, 2, 1, 39], [99191, 7, 6, 39], [99191, 12, 11, 30],
  [99193, 4, 3, 42], [99193, 7, 6, 41], [99193, 12, 11, 31],
  [99225, 4, 3, 46], [99225, 7, 6, 52], [99225, 10, 9, 50],
  [99226, 4, 3, 47], [99226, 11, 10, 52], [99226, 12, 11, 32],
  [99240, 3, 2, 37], [99240, 11, 10, 55], [99240, 12, 11, 33],
  [99247, 1, 0, 41], [99247, 8, 7, 56], [99247, 10, 9, 55],
  [99256, 2, 1, 60], [99256, 6, 5, 52], [99256, 10, 9, 56],
  [99257, 1, 0, 42], [99257, 6, 5, 53], [99257, 10, 9, 57],
  [99258, 1, 0, 43], [99258, 9, 8, 68], [99258, 10, 9, 58],
  [99267, 1, 0, 44], [99267, 2, 1, 64], [99267, 10, 9, 59],
  [99268, 8, 7, 66], [99268, 9, 8, 73], [99268, 10, 9, 60],
  [99269, 6, 5, 55], [99269, 7, 6, 61], [99269, 10, 9, 61],
  [99273, 5, 4, 53], [99273, 8, 7, 69], [99273, 12, 11, 35],
  [99276, 6, 5, 57], [99276, 8, 7, 71], [99276, 10, 9, 62],
  [99277, 1, 0, 47], [99277, 10, 9, 63], [99277, 12, 11, 36],
  [99278, 8, 7, 72], [99278, 10, 9, 64], [99278, 12, 11, 37],
  [99279, 5, 4, 54], [99279, 8, 7, 73], [99279, 12, 11, 38],
  [99280, 4, 3, 53], [99280, 5, 4, 55], [99280, 12, 11, 39],
  [99281, 6, 5, 58], [99281, 9, 8, 74], [99281, 12, 11, 40],
  [99284, 5, 4, 56], [99284, 10, 9, 65], [99284, 12, 11, 41],
  [99285, 1, 0, 48], [99285, 10, 9, 66], [99285, 12, 11, 42],
  [99286, 7, 6, 66], [99286, 9, 8, 76], [99286, 10, 9, 67],
  [99287, 5, 4, 57], [99287, 11, 10, 63], [99287, 12, 11, 43],
];
const EXPECTED_FACTION_3_MEMBERSHIP = [29, 26, 27, 30, 31, 33, 34, 36, 22, 40, 41, 42, 37, 38, 72, 88, 83, 92, 94, 77, 75, 113, 112, 99161, 99174, 99175, 99178, 99179, 99180, 99189, 99192, 99198, 99205, 99219, 99237, 99238, 99239, 99240, 99248, 99249, 99250, 99261, 99263, 99265, 99271, 99274, 99275];
const pairKey = (heroId, factionId) => `${heroId}:${factionId}`;
const fail = (message) => { throw new Error(`Hero–Faction relation validation failed: ${message}`); };
const check = (condition, message) => { if (!condition) fail(message); };
const exactKeys = (value, fields, label) => {
  check(value !== null && typeof value === 'object' && !Array.isArray(value), `${label} must be an object`);
  check(isDeepStrictEqual(Object.keys(value).sort(), [...fields].sort()), `${label} fields drift`);
};

export async function validateHeroFactionRelations(root = process.cwd()) {
  const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [evidence, hero15Evidence, canonical, heroes, factions] = await Promise.all([
    readJson(evidencePath), readJson(hero15EvidencePath), readJson(relationPath), readJson(heroIdentityPath), readJson(factionIdentityPath),
  ]);
  check(evidence.schemaVersion === 1 && evidence.evidenceClass === 'A'
    && evidence.semantics?.membershipField === 'RelatedHeros_ID'
    && evidence.semantics?.excludedField?.name === 'SuperHero_ID', 'membership source must be RelatedHeros_ID; SuperHero_ID is excluded');
  exactKeys(canonical, ['schemaVersion', 'scope', 'sourceEvidence', 'additionalSourceEvidence', 'membershipField', 'records'], 'relation canonical');
  check(canonical.schemaVersion === 1
    && canonical.scope === 'Explicit CN ConfigData Hero-to-Faction memberships for the original presentation slice, the independent Hero 15 and 16 claims, and the explicitly admitted internal memberships of existing Minimal Detail Heroes, including the selected Heroes from the ten-, thirty-one- and forty-card groups. Internal Index-only membership is also admitted for Heroes 19, 22, 23, 24, 41, 42, 43, 44, 45, 47, 48, 99232, 99237, 99242, 99248, 99251, 99260, 99261, 99262, 99263, 99265, 99266, 99270, 99271, 99272, 99274, 99275, 99282 and 99283. Internal memberships are also admitted for Heroes 69, 110, 132, 99197 and 99264. Internal Index-only memberships are also admitted for Heroes 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 131, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 99194, 99195, 99196, 99200, 99201, 99202, 99209, 99210, 99211, 99222, 99223, 99224, 99235, 99236, 99245 and 99246. Internal memberships are also admitted for Heroes 35, 111, 112, 113, 114, 115, 116, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 129, 130, 99162, 99168, 99169, 99170, 99181, 99186, 99187, 99190, 99191, 99193, 99225, 99226, 99240, 99247, 99256, 99257, 99258, 99267, 99268, 99269, 99273, 99276, 99277, 99278, 99279, 99280, 99281, 99284, 99285, 99286 and 99287. Publication eligibility is determined separately.'
    && canonical.sourceEvidence === evidencePath
    && canonical.additionalSourceEvidence === hero15EvidencePath
    && canonical.membershipField === 'RelatedHeros_ID', 'canonical scope or provenance pointer drift');
  exactKeys(heroes, ['schemaVersion', 'scope', 'records'], 'Hero identity owner');
  check(heroes.schemaVersion === 1 && Array.isArray(heroes.records), 'unsupported Hero identity owner');
  const heroIds = new Set(heroes.records.map((record) => record.heroId));
  for (const heroId of expectedByHero.keys()) check(heroIds.has(heroId), `Hero endpoint ${heroId} missing from identity owner`);
  const factionIds = new Set(factions.records.map((record) => record.factionId));
  check(isDeepStrictEqual(evidence.scope?.heroIds, [...expectedEvidenceByHero.keys()]), 'source evidence Hero scope drift');
  check(isDeepStrictEqual(evidence.scope?.factionIds, [...factionIds].sort((a, b) => a - b)), 'source evidence Faction scope drift');
  check(isDeepStrictEqual(evidence.records.map(({ ID }) => ID), [...factionIds].sort((a, b) => a - b)), 'source evidence Faction records drift');
  check(evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && evidence.source?.sourcePath === 'data/configdata/ConfigDataHeroTagInfo.json'
    && evidence.source?.sourceFileSha256 === '545e662920cde9f379ac03e15632e970d8a530bf2821e4dbeddc21d0f4ce4a91', 'Faction source identity drift');
  for (const heroId of expectedEvidenceByHero.keys()) check(heroIds.has(heroId), `source evidence Hero endpoint ${heroId} missing from identity owner`);

  const sourceByFaction = new Map(evidence.records.map((record) => [record.ID, record]));
  check(sourceByFaction.size === evidence.records.length, 'duplicate source Faction ID');
  check(isDeepStrictEqual(sourceByFaction.get(3)?.RelatedHeros_ID, EXPECTED_FACTION_3_MEMBERSHIP), 'Faction 3 source membership differs from the pinned source record');
  const sourcePairs = new Set();
  for (const [factionId, row] of sourceByFaction) {
    exactKeys(row, ['ID', 'Name', 'RelatedHeros_ID'], `source Faction ${factionId}`);
    check(Array.isArray(row.RelatedHeros_ID), `missing source membership list for faction ${factionId}`);
    for (const heroId of row.RelatedHeros_ID) {
      if (expectedEvidenceByHero.has(heroId)) sourcePairs.add(pairKey(heroId, factionId));
    }
  }
  const expectedEvidencePairs = new Set([...expectedEvidenceByHero].flatMap(([heroId, factionIdsForHero]) => factionIdsForHero.map((factionId) => pairKey(heroId, factionId))));
  check(isDeepStrictEqual(sourcePairs, expectedEvidencePairs), 'source RelatedHeros_ID target projection differs from the exact evidence-scoped relation set');
  exactKeys(hero15Evidence, ['schemaVersion', 'claimType', 'evidenceClass', 'scope', 'source', 'semantics', 'records', 'limitations', 'canonical', 'generated', 'productionRuntimeDependency'], 'Hero 15 Faction evidence');
  check(hero15Evidence.schemaVersion === 1 && hero15Evidence.claimType === 'hero-faction-membership'
    && hero15Evidence.evidenceClass === 'A' && isDeepStrictEqual(hero15Evidence.scope, { heroIds: [15], factionIds: [1, 2, 6] })
    && hero15Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && hero15Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && hero15Evidence.source?.tree === 'b18983f60cb054c2e6e094d64cdb98979211d7fc'
    && hero15Evidence.source?.path === 'data/configdata/ConfigDataHeroTagInfo.json'
    && hero15Evidence.source?.sourceFileSha256 === '545e662920cde9f379ac03e15632e970d8a530bf2821e4dbeddc21d0f4ce4a91'
    && hero15Evidence.source?.sourceEvidencePath === evidencePath
    && hero15Evidence.semantics?.heroMembershipField === 'RelatedHeros_ID'
    && hero15Evidence.semantics?.factionIdentityField === 'ID'
    && hero15Evidence.semantics?.excludedField === 'SuperHero_ID'
    && hero15Evidence.canonical === false && hero15Evidence.generated === false
    && hero15Evidence.productionRuntimeDependency === false, 'Hero 15 Faction evidence source pin, semantics, or boundary drift');
  const hero15SourcePairs = new Set();
  for (const claim of hero15Evidence.records) {
    exactKeys(claim, ['heroId', 'factionId', 'sourceLocator'], 'Hero 15 Faction claim');
    const source = sourceByFaction.get(claim.factionId);
    check(claim.heroId === 15 && [1, 2, 6].includes(claim.factionId)
      && source?.RelatedHeros_ID.includes(15)
      && claim.sourceLocator === `${evidencePath}#ID=${claim.factionId}/RelatedHeros_ID&contains=15`,
    `Hero 15 Faction source locator or membership mismatch for ${claim.factionId}`);
    const key = pairKey(claim.heroId, claim.factionId);
    check(!hero15SourcePairs.has(key), `duplicate Hero 15 Faction claim ${key}`);
    hero15SourcePairs.add(key);
  }
  check(isDeepStrictEqual([...hero15SourcePairs].sort(), [1, 2, 6].map((id) => pairKey(15, id)).sort()), 'Hero 15 Faction evidence must contain exactly three memberships');
  // Indices refer to the pinned HeroTagInfo rows and their RelatedHeros_ID arrays.
  const hero16Pairs = new Set();
  for (const [factionId, rowIndex, memberIndex] of [[2, 1, 20], [4, 3, 5], [7, 6, 9]]) {
    const row = evidence.records[rowIndex];
    check(row.ID === factionId && row.RelatedHeros_ID[memberIndex] === 16, `Hero 16 Faction source mismatch for ${factionId}`);
    hero16Pairs.add(pairKey(16, factionId));
  }
  for (const [heroId, factionId, rowIndex, offset] of batchMemberships) {
    // The projection omits some raw rows. Resolve its already-validated unique ID.
    const actual = sourceByFaction.get(factionId)?.RelatedHeros_ID[offset];
    check(actual === heroId,
      `Faction ${factionId} source position /${rowIndex}/RelatedHeros_ID/${offset} must contain Hero ${heroId}, actual ${actual}`);
  }
  const admittedPairs = new Set([...expectedEvidencePairs, ...hero15SourcePairs, ...hero16Pairs]);
  const expectedPairs = new Set([...expectedByHero].flatMap(([heroId, factionIdsForHero]) => factionIdsForHero.map((factionId) => pairKey(heroId, factionId))));

  check(Array.isArray(canonical.records) && canonical.records.length === admittedPairs.size, `relation count must be exactly ${admittedPairs.size} for the current evidence-backed Canonical scope`);
  const canonicalPairs = new Set();
  for (const record of canonical.records) {
    exactKeys(record, ['heroId', 'factionId', 'provenance'], `relation ${record.heroId}:${record.factionId}`);
    check(expectedEvidenceByHero.has(record.heroId) || [15, 16].includes(record.heroId), `Hero endpoint ${record.heroId} is out of scope`);
    check(heroIds.has(record.heroId), `unknown Hero endpoint ${record.heroId}`);
    check(factionIds.has(record.factionId), `unknown Faction endpoint ${record.factionId}`);
    const key = pairKey(record.heroId, record.factionId);
    check(admittedPairs.has(key) && !canonicalPairs.has(key), `unexpected or duplicate relation ${key}`);
    const source = sourceByFaction.get(record.factionId);
    check(source.RelatedHeros_ID.includes(record.heroId), `relation ${key} is not present in source RelatedHeros_ID`);
    const expectedLocator = record.heroId === 15
      ? `${hero15EvidencePath}#heroId=15&factionId=${record.factionId}`
      : `${evidencePath}#ID=${record.factionId}/RelatedHeros_ID&contains=${record.heroId}`;
    check(record.provenance === expectedLocator, `relation source locator drift for ${key}`);
    canonicalPairs.add(key);
  }
  check(isDeepStrictEqual(canonicalPairs, admittedPairs), 'canonical relation edge set differs from the exact evidence-backed relation set');
  for (const [heroId, factionIdsForHero] of expectedByHero) {
    for (const factionId of factionIdsForHero) check(canonicalPairs.has(pairKey(heroId, factionId)), `visible Hero ${heroId} presentation relation ${factionId} is missing`);
  }
  // Preserve the ordered owner from #370 (blob 3a069291c8e6055d8ee45fd97026a1402d5135da).
  const prefix = canonical.records.slice(0, 77).map(({ heroId, factionId, provenance }) => [heroId, factionId, provenance]);
  check(createHash('sha256').update(JSON.stringify(prefix)).digest('hex') === '8435e21fd4a6aa74a9ec8e86fbc4a3530b45a042742e8149664c0d1946a88eb5',
    'historical relation prefix order or provenance drift');
  const suffix = canonical.records.slice(prefix.length);
  check(suffix.length === batchMemberships.length, 'internal batch relation suffix length drift');
  for (const [i, [heroId, factionId]] of batchMemberships.entries()) {
    const row = suffix[i];
    check(row.heroId === heroId && row.factionId === factionId,
      `relation suffix index ${i}: expected ${heroId}:${factionId}, actual ${row.heroId}:${row.factionId}`);
  }
  process.stdout.write(`Hero–Faction relation owner: PASS (${new Set(canonical.records.map(row => row.heroId)).size} Canonical Heroes, ${canonicalPairs.size} admitted edges)\n`);
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) await validateHeroFactionRelations();
