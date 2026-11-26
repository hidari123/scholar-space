/**
 * 生成验收用的对比图。
 *
 * ⚠️ **两种视图** ——
 *   ① 场景 × 配色 的网格（一行一个场景，6 列配色）
 *   ② 每个场景单独一张（6 色并排）
 */

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const PROJECT = 'C:/work/scholarspace';
const CUT = join(PROJECT, 'assets/illustration/cut');
const OUT = join(PROJECT, 'assets/illustration/preview');

const SCHEMES = ['aurora', 'sky', 'sakura', 'amber', 'teal', 'slate'];

/**
 * 读一张已抠好的 PNG。
 */
async function loadCut(sceneId, schemeId, index = 0) {
  const path = join(CUT, `${sceneId}--${schemeId}--${index}.png`);
  if (!existsSync(path)) return null;

  return sharp(readFileSync(path), { density: 200 })
    .resize(200, 200, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
}

/**
 * 画标签文字层。
 */
function labelLayer(width, height, items) {
  const texts = items
    .map(
      (item) =>
        `<text x="${item.x}" y="${item.y}" font-family="Segoe UI, sans-serif" font-size="${item.size ?? 13}" fill="${item.color ?? '#33333d'}">${item.text}</text>`,
    )
    .join('\n');

  return Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${texts}</svg>`,
  );
}

/**
 * ① 全场景网格。
 */
async function buildOverview(sceneIds) {
  const CELL = 150;
  const PAD = 8;
  const LABEL_W = 150;
  const HEADER_H = 26;

  const width = LABEL_W + SCHEMES.length * (CELL + PAD) + PAD;
  const height = HEADER_H + sceneIds.length * (CELL + PAD) + PAD;

  const composites = [];
  const labels = [];

  // ⚠️ **表头**
  SCHEMES.forEach((scheme, index) => {
    labels.push({
      text: scheme,
      x: LABEL_W + PAD + index * (CELL + PAD) + 4,
      y: 18,
      size: 12,
      color: '#55555f',
    });
  });

  for (let row = 0; row < sceneIds.length; row += 1) {
    const sceneId = sceneIds[row];
    labels.push({
      text: sceneId,
      x: 8,
      y: HEADER_H + row * (CELL + PAD) + CELL / 2 + 4,
      size: 12,
    });

    for (let col = 0; col < SCHEMES.length; col += 1) {
      const buffer = await loadCut(sceneId, SCHEMES[col]);
      if (!buffer) continue;

      composites.push({
        input: buffer,
        left: LABEL_W + PAD + col * (CELL + PAD),
        top: HEADER_H + row * (CELL + PAD),
      });
    }
  }

  await sharp({
    create: { width, height, channels: 4, background: { r: 250, g: 249, b: 253, alpha: 1 } },
  })
    .composite([...composites, { input: labelLayer(width, height, labels), left: 0, top: 0 }])
    .png()
    .toFile(join(OUT, 'overview.png'));

  console.log(`  overview.png (${sceneIds.length} 场景)`);
}

/**
 * ② 单场景 6 色并排。
 */
async function buildSceneSheet(sceneId) {
  const CELL = 240;
  const PAD = 12;
  const LABEL_H = 24;
  const BG = { r: 250, g: 249, b: 253, alpha: 1 };

  const width = SCHEMES.length * (CELL + PAD) + PAD;
  const height = CELL + PAD + LABEL_H + PAD + 26;

  const composites = [];
  const labels = [];

  for (let index = 0; index < SCHEMES.length; index += 1) {
    const buffer = await loadCut(sceneId, SCHEMES[index]);
    if (!buffer) continue;

    const x = PAD + index * (CELL + PAD);
    const y = 26 + PAD;
    composites.push({ input: buffer, left: x, top: y });
    labels.push({ text: SCHEMES[index], x: x + 3, y: y + CELL + 6 });
  }

  labels.unshift({
    text: sceneId,
    x: PAD,
    y: 18,
    size: 15,
    color: '#22222c',
  });

  await sharp({
    create: { width, height, channels: 4, background: BG },
  })
    .composite([...composites, { input: labelLayer(width, height, labels), left: 0, top: 0 }])
    .png()
    .toFile(join(OUT, `scene-${sceneId}.png`));
}

const SCENE_IDS = [
  'empty-list', 'search-empty', 'not-found', 'server-error',
  'offline', 'forbidden', 'processing', 'uploading',
  'success', 'welcome', 'invitation', 'settings',
  'no-papers', 'no-slides', 'no-community', 'no-projects',
  'no-bookmarks', 'no-comments', 'ai-chat', 'ai-assistant',
  'analytics', 'workflow', 'teamwork', 'researching',
];

console.log('生成对比图：');
await buildOverview(SCENE_IDS);

for (const sceneId of SCENE_IDS) {
  await buildSceneSheet(sceneId);
}

console.log(`  ${SCENE_IDS.length} 张单场景图`);
console.log(`输出: ${OUT}`);
