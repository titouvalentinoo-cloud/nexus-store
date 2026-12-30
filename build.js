const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const JavaScriptObfuscator = require('javascript-obfuscator');

const ROOT_DIR = __dirname;
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const IGNORED_NAMES = new Set([
  'node_modules',
  '.git',
  '.firebase',
  'dist',
  'build.js',
  'package.json',
  'package-lock.json',
  'firebase.json',
  '.firebaserc',
]);

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg']);
const TEXT_EXTS = new Set(['.html', '.htm', '.css', '.js']);
const PRESERVED_IMAGE_RE = /(?:^|[\\/])(?:favicon[^\\/]*|apple-touch-icon[^\\/]*|og[-_.][^\\/]*)\.(?:png|jpe?g)$|(?:^|[\\/])feed-images[\\/].*\.(?:png|jpe?g)$/i;
const IMAGE_REF_RE = /([a-zA-Z0-9_./\\-]*?)\.(png|jpe?g)(?=[\s"'`)?#]|$)/gi;

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    if (IGNORED_NAMES.has(entry.name)) {
      continue;
    }
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function walkFiles(dir, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, results);
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

async function convertImagesToWebp(files) {
  let convertedCount = 0;
  let skippedCount = 0;

  for (const filePath of files) {
    const ext = path.extname(filePath).toLowerCase();
    if (!IMAGE_EXTS.has(ext)) {
      continue;
    }

    if (PRESERVED_IMAGE_RE.test(filePath)) {
      skippedCount++;
      continue;
    }

    const webpPath = filePath.slice(0, -ext.length) + '.webp';
    await sharp(filePath)
      .webp({ quality: 80 })
      .toFile(webpPath);

    fs.unlinkSync(filePath);
    convertedCount++;
  }

  return { convertedCount, skippedCount };
}

function rewriteImageReferences(files) {
  let updatedCount = 0;

  for (const filePath of files) {
    const ext = path.extname(filePath).toLowerCase();
    if (!TEXT_EXTS.has(ext)) {
      continue;
    }

    const original = fs.readFileSync(filePath, 'utf8');
    const updated = original.replace(IMAGE_REF_RE, (match, prefix, imgExt) => {
      const candidate = `${prefix}.${imgExt}`;
      if (/(?:^|[/\\])(?:favicon[^/\\]*|apple-touch-icon[^/\\]*|og[-_.][^/\\]*)\.(?:png|jpe?g)$/i.test(candidate) || /(?:^|[/\\])feed-images[/\\]/i.test(candidate)) {
        return match;
      }
      return `${prefix}.webp`;
    });

    if (updated !== original) {
      fs.writeFileSync(filePath, updated, 'utf8');
      updatedCount++;
    }
  }

  return updatedCount;
}

function obfuscateJsFiles(files) {
  let obfuscatedCount = 0;

  for (const filePath of files) {
    if (path.extname(filePath).toLowerCase() !== '.js') {
      continue;
    }

    const source = fs.readFileSync(filePath, 'utf8');
    const result = JavaScriptObfuscator.obfuscate(source, {
      compact: true,
      stringArray: true,
      stringArrayEncoding: ['base64'],
      controlFlowFlattening: true,
      controlFlowFlatteningThreshold: 0.5,
      disableConsoleOutput: true,
    });

    fs.writeFileSync(filePath, result.getObfuscatedCode(), 'utf8');
    obfuscatedCount++;
  }

  return obfuscatedCount;
}

async function build() {
  console.log('Cleaning dist/...');
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  console.log('Copying project files to dist/...');
  copyDirRecursive(ROOT_DIR, DIST_DIR);

  const distFiles = walkFiles(DIST_DIR);

  console.log('Converting images to WebP...');
  const { convertedCount, skippedCount } = await convertImagesToWebp(distFiles);
  console.log(`Converted ${convertedCount} images to WebP (kept ${skippedCount} favicon/OG images).`);

  const updatedDistFiles = walkFiles(DIST_DIR);

  console.log('Rewriting image references in HTML, CSS, and JS files...');
  const rewrittenCount = rewriteImageReferences(updatedDistFiles);
  console.log(`Updated image references in ${rewrittenCount} files.`);

  console.log('Obfuscating JS files in dist/...');
  const obfuscatedCount = obfuscateJsFiles(updatedDistFiles);
  console.log(`Obfuscated ${obfuscatedCount} JS files.`);

  console.log('Build completed successfully!');
}

build().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
