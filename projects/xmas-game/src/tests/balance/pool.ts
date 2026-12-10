// Plays the runs of the balance run at the same time, one worker thread for
// each processor core. A run depends only on its job, so the results are the
// same as when one thread plays them in turn.
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import type { Job, JobResult } from './play';

/** The pool gives up after this long, so that a run that hangs can't block a session. */
export const TIME_LIMIT_MS = 100_000;

/** Plays every job. The results come back in the order of the jobs. */
export async function playAll(jobs: Job[]): Promise<JobResult[]> {
  const size = Math.max(1, Math.min(jobs.length, availableParallelism() - 1));
  const workers = Array.from(
    { length: size },
    // A path, not a URL: the test environment replaces the URL class of Node.
    () => new Worker(join(dirname(fileURLToPath(import.meta.url)), 'worker.mjs')),
  );
  const results: JobResult[] = new Array<JobResult>(jobs.length);
  let next = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`The balance run passed its time limit of ${TIME_LIMIT_MS / 1000} s.`)),
      TIME_LIMIT_MS,
    );
  });
  const work = workers.map(
    (w) =>
      new Promise<void>((resolve, reject) => {
        w.once('error', reject);
        // A worker that exits with work left would hold the pool until the time limit.
        w.once('exit', (code) => reject(new Error(`A worker of the balance run exited with code ${code}.`)));
        const give = () => {
          if (next >= jobs.length) return resolve();
          const i = next++;
          w.once('message', (r: JobResult) => {
            results[i] = r;
            give();
          });
          w.postMessage(jobs[i]);
        };
        give();
      }),
  );
  try {
    await Promise.race([Promise.all(work), limit]);
  } finally {
    clearTimeout(timer);
    await Promise.all(workers.map((w) => w.terminate()));
  }
  return results;
}
