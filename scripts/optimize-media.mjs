import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import sharp from 'sharp';
import ffmpegPath from 'ffmpeg-static';

sharp.cache(false);

const ROOT = process.cwd();

function kb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function optimizeStaticImage(relSrc, relDest, opts = {}) {
  const src = path.join(ROOT, relSrc);
  const dest = path.join(ROOT, relDest);
  if (!fs.existsSync(src)) {
    console.log(`[skip] missing ${relSrc}`);
    return;
  }
  const beforeSize = fs.statSync(src).size;
  const tmp = dest + '.tmp.webp';
  const inputBuf = fs.readFileSync(src);

  let pipeline = sharp(inputBuf);
  if (opts.maxWidth) {
    const meta = await sharp(inputBuf).metadata();
    if (meta.width && meta.width > opts.maxWidth) {
      pipeline = pipeline.resize({ width: opts.maxWidth, withoutEnlargement: true });
    }
  }
  await pipeline
    .webp({
      quality: opts.quality ?? 80,
      alphaQuality: opts.alphaQuality ?? 85,
      effort: 5,
    })
    .toFile(tmp);

  const afterSize = fs.statSync(tmp).size;
  if (relSrc === relDest && afterSize >= beforeSize) {
    fs.unlinkSync(tmp);
    console.log(`[keep] ${relSrc} (${kb(beforeSize)} <= ${kb(afterSize)})`);
  } else {
    fs.copyFileSync(tmp, dest);
    fs.unlinkSync(tmp);
    console.log(`[webp] ${relSrc} (${kb(beforeSize)}) -> ${relDest} (${kb(afterSize)})`);
  }
}

async function convertAnimatedWebpToVideo(slug) {
  const relSrc = `public/assets/challenges/${slug}.webp`;
  const src = path.join(ROOT, relSrc);
  if (!fs.existsSync(src)) {
    console.log(`[skip] missing ${relSrc}`);
    return;
  }

  const outMp4 = path.join(ROOT, `public/videos/challenges/${slug}.mp4`);
  const outWebm = path.join(ROOT, `public/videos/challenges/${slug}.webm`);
  const outPoster = path.join(ROOT, `public/assets/challenges/${slug}-poster.webp`);

  const meta = await sharp(src, { animated: true }).metadata();
  const pages = meta.pages || 1;
  const width = meta.width;
  const pageHeight = meta.pageHeight || Math.round((meta.height || 0) / pages);
  const delays = meta.delay && meta.delay.length ? meta.delay : [40];
  const avgDelayMs = delays.reduce((a, b) => a + b, 0) / delays.length || 40;
  const fps = Math.max(8, Math.min(30, Math.round(1000 / avgDelayMs)));

  const beforeSize = fs.statSync(src).size;
  console.log(`\n[anim] ${slug}.webp: ${width}x${pageHeight}, ${pages} frames, ~${fps} fps (${kb(beforeSize)})`);

  // Ensure output dirs exist
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });

  // Extract poster from first frame
  await sharp(src, { page: 0 })
    .resize({ width: Math.min(720, width), withoutEnlargement: true })
    .webp({ quality: 80, effort: 5 })
    .toFile(outPoster);
  console.log(`  poster -> ${path.relative(ROOT, outPoster)} (${kb(fs.statSync(outPoster).size)})`);

  // Extract all composited frames via vertical strip
  const tmpDir = path.join(ROOT, 'scratch', `frames-${slug}`);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  // Decode full animated strip into raw RGBA buffer
  const { data, info } = await sharp(src, { animated: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const frameByteSize = info.width * pageHeight * info.channels;
  for (let i = 0; i < pages; i++) {
    const offset = i * frameByteSize;
    if (offset + frameByteSize > data.length) break;
    const frameBuf = data.subarray(offset, offset + frameByteSize);
    const framePath = path.join(tmpDir, `frame_${String(i).padStart(4, '0')}.png`);
    await sharp(frameBuf, {
      raw: {
        width: info.width,
        height: pageHeight,
        channels: info.channels,
      },
    })
      .flatten({ background: { r: 20, g: 33, b: 61 } })
      .png({ compressionLevel: 1 })
      .toFile(framePath);
  }

  const inputPattern = path.join(tmpDir, 'frame_%04d.png');

  // Encode MP4 (H.264, CRF 28, max 720px wide, no audio, faststart)
  execFileSync(ffmpegPath, [
    '-y',
    '-framerate', String(fps),
    '-i', inputPattern,
    '-vf', "scale='min(720,iw)':-2:flags=lanczos,format=yuv420p",
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '28',
    '-an',
    '-movflags', '+faststart',
    outMp4,
  ], { stdio: 'pipe' });

  // Encode WebM (VP9, CRF 34, max 720px wide, no audio)
  execFileSync(ffmpegPath, [
    '-y',
    '-framerate', String(fps),
    '-i', inputPattern,
    '-vf', "scale='min(720,iw)':-2:flags=lanczos",
    '-c:v', 'libvpx-vp9',
    '-crf', '34',
    '-b:v', '0',
    '-deadline', 'good',
    '-cpu-used', '4',
    '-an',
    outWebm,
  ], { stdio: 'pipe' });

  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log(`  mp4    -> ${path.relative(ROOT, outMp4)} (${kb(fs.statSync(outMp4).size)})`);
  console.log(`  webm   -> ${path.relative(ROOT, outWebm)} (${kb(fs.statSync(outWebm).size)})`);
}

async function main() {
  console.log('=== 1. Optimizing static images ===');
  await optimizeStaticImage('public/wonder/earth-4k.webp', 'public/wonder/earth-4k.webp', { quality: 78 });
  await optimizeStaticImage('public/wonder/earth-2k.webp', 'public/wonder/earth-2k.webp', { quality: 78 });
  await optimizeStaticImage('public/wonder/earth-bump.png', 'public/wonder/earth-bump.webp', { quality: 82 });
  await optimizeStaticImage('public/wonder/Alpine Lake Sunset Overlook.png', 'public/wonder/alpine-lake-sunset-overlook.webp', { maxWidth: 1600, quality: 80 });
  await optimizeStaticImage('public/meet/hand-back.png', 'public/meet/hand-back.webp', { quality: 82, alphaQuality: 85 });
  await optimizeStaticImage('public/meet/thumb.png', 'public/meet/thumb.webp', { quality: 82, alphaQuality: 85 });
  await optimizeStaticImage('public/meet/vaya-symbol.png', 'public/meet/vaya-symbol.webp', { quality: 85, alphaQuality: 90 });
  await optimizeStaticImage('public/meet/alpine-clouds.webp', 'public/meet/alpine-clouds.webp', { quality: 78 });
  await optimizeStaticImage('public/videos/phone-plan-trip-poster.jpg', 'public/videos/phone-plan-trip-poster.webp', { quality: 80 });
  await optimizeStaticImage('public/videos/phone-itinerary-poster.jpg', 'public/videos/phone-itinerary-poster.webp', { quality: 80 });

  console.log('\n=== 2. Converting animated challenge WebPs to MP4 + WebM + Poster ===');
  const slugs = [
    'overcrowding',
    'local-guides',
    'changing-plans',
    'unreasonable-prices',
    'safety-concerns',
    'too-much-planning',
  ];
  for (const slug of slugs) {
    await convertAnimatedWebpToVideo(slug);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
