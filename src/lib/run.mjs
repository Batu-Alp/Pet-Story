import { spawn } from 'node:child_process';

/** Run a program without a shell. Resolves with stdout and stderr, rejects on failure. */
export function run(command, args, { input, show = false } = {}) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, {
      stdio: [input === undefined ? 'ignore' : 'pipe', show ? 'inherit' : 'pipe', show ? 'inherit' : 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout?.setEncoding('utf8').on('data', (d) => (stdout += d));
    child.stderr?.setEncoding('utf8').on('data', (d) => (stderr += d));
    child.on('error', (e) =>
      fail(new Error(e.code === 'ENOENT' ? `Program not found: ${command}` : `${command}: ${e.message}`)));
    child.on('close', (code) =>
      code === 0 ? done({ stdout, stderr }) : fail(new Error(`${command} exited with ${code}\n${stderr.slice(-2000)}`)));
    if (input !== undefined) child.stdin.end(input, 'utf8');
  });
}
