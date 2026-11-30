/**
 * 把 20 本书的 PDF 传到 Cloudflare R2
 * ---------------------------------------------------------------
 * 用法：
 *   node scripts/r2-upload.mjs --dry-run                 # 只打印要执行的命令
 *   node scripts/r2-upload.mjs --bucket sgl-library      # 真传
 *   node scripts/r2-upload.mjs --only books/1984.pdf     # 只传一本
 *
 * 前置：
 *   1. npx wrangler login（或设好 CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID）
 *   2. 本机有 scripts/library-sources.json（key → 本地绝对路径，不进仓库）
 *
 * key 与 src/content/library/*.md 里的 pdf 字段一一对应。
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const has = (name) => argv.includes(`--${name}`);
const value = (name, fallback) => {
  const index = argv.indexOf(`--${name}`);
  return index >= 0 ? argv[index + 1] : fallback;
};

const bucket = value('bucket', process.env.R2_BUCKET || 'sgl-library');
const manifestPath = value('manifest', path.join('scripts', 'library-sources.json'));
const only = value('only', '');
const dryRun = has('dry-run');

if (!fs.existsSync(manifestPath)) {
  console.error(`找不到 ${manifestPath}`);
  console.error('这个文件是「PDF key → 本地路径」的映射，属本机文件，不进仓库。');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const entries = Object.entries(manifest).filter(([key]) => !only || key === only);

if (!entries.length) {
  console.error(only ? `清单里没有 ${only}` : '清单是空的');
  process.exit(1);
}

let uploaded = 0;
let skipped = 0;
const failed = [];

for (const [key, file] of entries) {
  if (!fs.existsSync(file)) {
    console.log(`跳过  ${key}  本地文件不存在：${file}`);
    skipped += 1;
    continue;
  }
  const mb = (fs.statSync(file).size / 1048576).toFixed(1);
  const cmd = `npx --yes wrangler r2 object put ${bucket}/${key} --file="${file}" --content-type=application/pdf --remote`;

  if (dryRun) {
    console.log(`待传  ${key}  ${mb} MB`);
    console.log(`      ${cmd}`);
    continue;
  }

  console.log(`\n上传  ${key}  ${mb} MB`);
  const result = spawnSync(cmd, { stdio: 'inherit', shell: true });
  if (result.status === 0) {
    uploaded += 1;
  } else {
    failed.push(key);
  }
}

console.log('\n──── 汇总 ────');
console.log(`桶：${bucket}`);
if (dryRun) {
  console.log(`共 ${entries.length} 个文件，这是 dry run，没有真正上传。`);
} else {
  console.log(`成功 ${uploaded} 个${skipped ? `，跳过 ${skipped} 个` : ''}${failed.length ? `，失败 ${failed.length} 个：${failed.join(', ')}` : ''}`);
}
if (failed.length) process.exitCode = 1;
