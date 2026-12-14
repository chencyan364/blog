import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const branch = process.env.DEPLOY_BRANCH || 'deploy';

function run(cmd, args, cwd = rootDir) {
  execFileSync(cmd, args, {
    cwd,
    stdio: 'inherit',
  });
}

function capture(cmd, args, cwd = rootDir) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
  }).trim();
}

// 1. Build and verify static site locally via Node directly (Windows-safe)
const astroBin = path.join(rootDir, 'node_modules', 'astro', 'bin', 'astro.mjs');
run(process.execPath, [astroBin, 'build']);
run(process.execPath, [path.join(rootDir, 'scripts', 'verify-dist.mjs')]);

if (!fs.existsSync(distDir)) {
  console.error('未找到 dist 目录，构建可能未成功。');
  process.exit(1);
}

const remoteUrl = capture('git', ['remote', 'get-url', 'origin']);
const sourceSha = capture('git', ['rev-parse', '--short', 'HEAD']);
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cyanworld-blog-deploy-'));

try {
  // 2. Copy static output into an isolated temporary repository targeting the deploy branch
  fs.cpSync(distDir, tempDir, { recursive: true });
  fs.writeFileSync(path.join(tempDir, '.nojekyll'), '', 'utf8');

  run('git', ['init', '-b', branch], tempDir);
  run('git', ['config', 'core.quotepath', 'false'], tempDir);

  let userName = 'Cyanworld Deploy';
  let userEmail = 'deploy@cyanworld.me';
  try {
    userName = capture('git', ['config', 'user.name']) || userName;
    userEmail = capture('git', ['config', 'user.email']) || userEmail;
  } catch {}

  run('git', ['config', 'user.name', userName], tempDir);
  run('git', ['config', 'user.email', userEmail], tempDir);
  run('git', ['add', '-A'], tempDir);
  run('git', ['commit', '-m', `chore(deploy): publish static site from ${sourceSha}`], tempDir);
  run('git', ['remote', 'add', 'origin', remoteUrl], tempDir);
  run('git', ['push', '--force', 'origin', branch], tempDir);

  console.log(`\n静态产物已推送至 origin/${branch}（来源提交 ${sourceSha}）。`);
  console.log('服务器执行: ssh chen "update-blog" 即可拉取生效。');
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
