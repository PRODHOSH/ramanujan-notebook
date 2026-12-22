// Estimates a depth map for each scene image, so the site can move the camera inside it.
// usage: node run.mjs <image dir>
import { pipeline, env } from '@huggingface/transformers';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
env.localModelPath = path.join(import.meta.dirname, 'models');
env.allowRemoteModels = false;
const est = await pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small', { dtype: 'fp32' });
for (const f of fs.readdirSync(dir).filter((f) => /^scene-.*\.(webp|png|jpg)$/.test(f) && !f.includes('depth'))) {
  const tmp = path.join(dir, `_${f}.png`);
  await sharp(path.join(dir, f)).resize(1400).png().toFile(tmp);
  const { depth } = await est(tmp);
  fs.unlinkSync(tmp);
  const out = path.join(dir, f.replace(/\.\w+$/, '-depth.webp'));
  await sharp(Buffer.from(depth.data), { raw: { width: depth.width, height: depth.height, channels: 1 } })
    .resize(1024)
    .blur(1.6)
    .webp({ quality: 92 })
    .toFile(out);
  console.log(out.split('/').pop(), depth.width, depth.height);
}
