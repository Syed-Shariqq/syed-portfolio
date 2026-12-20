import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const OG_REQUIRED_W = 1200;
const OG_REQUIRED_H = 630;
const OG_MAX_BYTES = 300 * 1024;
const JPEG_SOF_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

async function exists(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.isFile() ? stat : null;
  } catch {
    return null;
  }
}

function parseJpegDimensions(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return null;
  }

  let offset = 2;
  while (offset + 1 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      return null;
    }
    // Skip any 0xFF fill bytes
    while (offset < buffer.length && buffer[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= buffer.length) {
      return null;
    }

    const marker = buffer[offset];
    offset += 1;

    // Standalone markers without length field (TEM, RST0-RST7)
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      continue;
    }
    // EOI or SOS before SOF means no dimensions found
    if (marker === 0xd9 || marker === 0xda) {
      return null;
    }

    if (offset + 1 >= buffer.length) {
      return null;
    }
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length) {
      return null;
    }

    if (JPEG_SOF_MARKERS.has(marker)) {
      if (segmentLength < 7) {
        return null;
      }
      return {
        height: buffer.readUInt16BE(offset + 3),
        width: buffer.readUInt16BE(offset + 5),
      };
    }

    offset += segmentLength;
  }

  return null;
}

async function main() {
  const checks = [];
  let failed = false;

  const record = (label, ok, detail) => {
    checks.push({ label, ok, detail });
    if (!ok) failed = true;
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${label}: ${detail}`);
  };

  // 1. public/resume.pdf
  const resumePath = path.join(ROOT, 'public/resume.pdf');
  const resumeStat = await exists(resumePath);
  record(
    'public/resume.pdf',
    Boolean(resumeStat && resumeStat.size > 0),
    resumeStat ? `${(resumeStat.size / 1024).toFixed(1)} kB` : 'Missing file'
  );

  // 2. public/favicon.svg
  const faviconPath = path.join(ROOT, 'public/favicon.svg');
  const faviconStat = await exists(faviconPath);
  record(
    'public/favicon.svg',
    Boolean(faviconStat && faviconStat.size > 0),
    faviconStat ? `${faviconStat.size} bytes` : 'Missing file'
  );

  // 3. public/og.jpg (exists, valid JPEG, 1200x630, < 300 kB)
  const ogPath = path.join(ROOT, 'public/og.jpg');
  const ogStat = await exists(ogPath);
  if (!ogStat) {
    record('public/og.jpg', false, 'Missing file');
  } else {
    const buf = await fs.readFile(ogPath);
    const dims = parseJpegDimensions(buf);
    const sizeKb = (ogStat.size / 1024).toFixed(1);
    if (!dims) {
      record('public/og.jpg', false, `Not a valid JPEG (${sizeKb} kB)`);
    } else {
      const dimsOk = dims.width === OG_REQUIRED_W && dims.height === OG_REQUIRED_H;
      const sizeOk = ogStat.size < OG_MAX_BYTES;
      const issues = [];
      if (!dimsOk) {
        issues.push(`expected ${OG_REQUIRED_W}x${OG_REQUIRED_H}, got ${dims.width}x${dims.height}`);
      }
      if (!sizeOk) {
        issues.push(`expected < 300 kB, got ${sizeKb} kB`);
      }
      record(
        'public/og.jpg',
        dimsOk && sizeOk,
        issues.length > 0 ? issues.join('; ') : `${dims.width}x${dims.height}, ${sizeKb} kB`
      );
    }
  }

  // 4. Verify every id/import in src/data/assets.js resolves under src/assets/real/ or placeholder
  const assetsSrc = await fs.readFile(path.join(ROOT, 'src/data/assets.js'), 'utf8');
  const importRegex = /import\s+(\w+)\s+from\s+['"]([^'"]+)['"]/g;
  const importedFiles = new Map();
  let match;
  while ((match = importRegex.exec(assetsSrc)) !== null) {
    const [, varName, relPath] = match;
    importedFiles.set(varName, relPath);
  }

  const placeholders = [];
  const realFiles = [];
  const missingImports = [];

  for (const [varName, relPath] of importedFiles.entries()) {
    const absPath = path.resolve(ROOT, 'src/data', relPath);
    const stat = await exists(absPath);
    if (!stat) {
      missingImports.push(`${varName} -> ${relPath}`);
    } else if (relPath.includes('/assets/real/')) {
      realFiles.push(path.basename(absPath));
    } else if (relPath.includes('/assets/placeholders/')) {
      placeholders.push(path.basename(absPath));
    } else {
      placeholders.push(`${relPath} (non-real path)`);
    }
  }

  // Also check every entry with an `id` in assets.js points to a known `src` variable
  const entryRegex = /id:\s*['"]([^'"]+)['"][\s\S]*?src:\s*(\w+)/g;
  const idsChecked = [];
  const unresolvedIds = [];
  while ((match = entryRegex.exec(assetsSrc)) !== null) {
    const [, id, srcVar] = match;
    idsChecked.push(id);
    if (!importedFiles.has(srcVar)) {
      unresolvedIds.push(`${id} (src=${srcVar})`);
    }
  }

  record(
    'assets.js imports',
    missingImports.length === 0 && unresolvedIds.length === 0,
    missingImports.length === 0 && unresolvedIds.length === 0
      ? `${realFiles.length} real file(s), ${placeholders.length} placeholder(s), ${idsChecked.length} id entry(ies) resolved`
      : `Missing: [${missingImports.join(', ')}] Unresolved IDs: [${unresolvedIds.join(', ')}]`
  );

  if (placeholders.length > 0) {
    console.log('\nIntentional placeholders:');
    for (const item of placeholders) {
      console.log(`  - ${item}`);
    }
  } else {
    console.log('\nIntentional placeholders: none');
  }

  const passedCount = checks.filter((c) => c.ok).length;
  console.log(`\nSummary: ${passedCount}/${checks.length} asset checks passed`);

  if (failed) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('check-assets crashed:', error);
  process.exit(1);
});
