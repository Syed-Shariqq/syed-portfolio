import { spawnSync } from 'node:child_process';

const STEPS = [
  { name: 'lint', args: ['run', 'lint'] },
  { name: 'build', args: ['run', 'build'] },
  { name: 'validate:content', args: ['run', 'validate:content'] },
  { name: 'check:assets', args: ['run', 'check:assets'] },
  { name: 'check:links', args: ['run', 'check:links'] },
];

const results = [];

for (const step of STEPS) {
  console.log(`\n=== ${step.name} ===`);
  const res = spawnSync('npm', step.args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  const ok = res.status === 0;
  results.push({ name: step.name, ok, status: res.status ?? 1 });
}

console.log('\n=== VERIFY SUMMARY ===');
for (const r of results) {
  console.log(`[${r.ok ? 'PASS' : 'FAIL'}] ${r.name}${r.ok ? '' : ` (exit ${r.status})`}`);
}

const failed = results.filter((r) => !r.ok);
if (failed.length > 0) {
  console.log(`\n${failed.length}/${results.length} step(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${results.length} steps passed.`);
