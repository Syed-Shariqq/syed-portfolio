import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TIMEOUT_MS = 10_000;

function extractExternalUrls(text) {
  const matches = text.match(/https?:\/\/[^\s"'`)<>]+/g) ?? [];
  return matches.map((raw) => raw.replace(/[.,;:'"]+$/, ''));
}

async function fetchWithTimeout(url, method) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; syed-portfolio-link-check/1.0)',
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function checkUrl(url) {
  let response;
  try {
    response = await fetchWithTimeout(url, 'HEAD');
    // Fall back to GET if HEAD is disallowed, blocked, or returns 4xx/5xx (some hosts reject HEAD).
    if (!response.ok && response.status !== 999) {
      response = await fetchWithTimeout(url, 'GET');
    }
  } catch (headError) {
    try {
      response = await fetchWithTimeout(url, 'GET');
    } catch (getError) {
      return {
        url,
        status: 'ERR',
        result: 'FAIL',
        note: getError?.name === 'AbortError' ? 'Timeout (10s)' : getError?.message || headError?.message,
      };
    }
  }

  const { status } = response;
  let hostname = '';
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    hostname = '';
  }
  const isBotBlockedHost =
    hostname === 'linkedin.com' ||
    hostname.endsWith('.linkedin.com') ||
    hostname === 'leetcode.com' ||
    hostname.endsWith('.leetcode.com');
  const isGitHubRepo = /^https?:\/\/(www\.)?github\.com\/[^/]+\/[^/?#]+/i.test(url);

  if (isBotBlockedHost && (status === 403 || status === 999)) {
    return {
      url,
      status,
      result: 'WARN',
      note: 'blocks automated requests; verify manually',
    };
  }

  if (status >= 200 && status < 400) {
    return { url, status, result: 'PASS', note: '' };
  }

  if (isGitHubRepo && status === 404) {
    return {
      url,
      status,
      result: 'FAIL',
      note: 'GitHub repo returned 404 (private, renamed, or wrong URL).',
    };
  }

  return {
    url,
    status,
    result: 'FAIL',
    note: `HTTP ${status}`,
  };
}

async function main() {
  const [portfolioSrc, indexSrc] = await Promise.all([
    fs.readFile(path.join(ROOT, 'src/data/portfolio.js'), 'utf8'),
    fs.readFile(path.join(ROOT, 'index.html'), 'utf8'),
  ]);

  const rawUrls = [...extractExternalUrls(portfolioSrc), ...extractExternalUrls(indexSrc)];
  const uniqueUrls = [...new Set(rawUrls)].filter((url) => !url.includes('schema.org'));

  if (uniqueUrls.length === 0) {
    console.log('No external URLs found.');
    return;
  }

  console.log(`Checking ${uniqueUrls.length} external URL(s)...\n`);

  const results = [];
  for (const url of uniqueUrls) {
    const res = await checkUrl(url);
    results.push(res);
    const noteSuffix = res.note ? ` — ${res.note}` : '';
    console.log(`[${res.result}] ${String(res.status).padStart(3, ' ')}  ${res.url}${noteSuffix}`);
  }

  const passed = results.filter((r) => r.result === 'PASS').length;
  const warned = results.filter((r) => r.result === 'WARN').length;
  const failed = results.filter((r) => r.result === 'FAIL').length;

  console.log(`\nSummary: ${passed} PASS, ${warned} WARN, ${failed} FAIL`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('check-links crashed:', error);
  process.exit(1);
});
