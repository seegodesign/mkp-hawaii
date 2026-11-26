import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { setTimeout } from 'node:timers/promises';

const projectRoot = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const astro = spawnSync('astro', ['dev', 'stop'], {
  cwd: projectRoot,
  stdio: 'inherit',
});
process.exitCode = astro.status ?? 1;
if (astro.error) console.error(astro.error.message);

// Only stop Tina dev processes belonging to this checkout. A local build or
// another project's server may also use these ports and must be left alone.
const listeners = spawnSync('lsof', [
  '-nP', '-t', '-iTCP:4002', '-sTCP:LISTEN',
], { encoding: 'utf8' });
if (listeners.error || (listeners.status !== 0 && listeners.status !== 1)) {
  console.error('Could not inspect the Tina port:', listeners.error?.message || listeners.stderr);
  process.exitCode = 1;
} else {
  let stopped = false;
  for (const value of new Set(listeners.stdout.trim().split(/\s+/).filter(Boolean))) {
    const pid = Number(value);
    if (!Number.isSafeInteger(pid) || pid <= 1) continue;
    const cwd = spawnSync('lsof', ['-a', '-p', value, '-d', 'cwd', '-Fn'], { encoding: 'utf8' });
    if (!cwd.stdout.split('\n').includes(`n${projectRoot}`)) continue;
    const command = spawnSync('ps', ['-p', value, '-o', 'command='], { encoding: 'utf8' });
    if (command.error || command.status !== 0) {
      console.error(`Could not verify Tina process ${pid}; leaving it running.`);
      process.exitCode = 1;
      continue;
    }
    if (!/\btinacms\b.*\bdev\b/.test(command.stdout)) continue;
    try {
      process.kill(pid, 'SIGINT');
      let exited = false;
      for (let attempt = 0; attempt < 50; attempt++) {
        try {
          process.kill(pid, 0);
        } catch (error) {
          if (error.code !== 'ESRCH') throw error;
          exited = true;
          break;
        }
        await setTimeout(100);
      }
      if (!exited) throw new Error(`Tina process ${pid} has not exited after 5 seconds.`);
      console.log(`Stopped Tina dev server (PID ${pid}).`);
      stopped = true;
    } catch (error) {
      if (error.code === 'ESRCH') continue;
      console.error(error.message);
      process.exitCode = 1;
    }
  }
  if (!stopped && !process.exitCode) console.log('No Tina dev server running for this project.');
}
