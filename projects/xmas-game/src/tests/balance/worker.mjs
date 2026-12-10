// A worker thread of the balance run. It plays the runs that pool.ts sends.
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parentPort } from 'node:worker_threads';

// The files of the game import each other without a file extension, and Node needs one.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && context.parentURL) {
      for (const tail of ['.ts', '/index.ts']) {
        const url = new URL(specifier + tail, context.parentURL);
        if (existsSync(fileURLToPath(url))) return nextResolve(url.href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const { runJob } = await import('./play.ts');
parentPort.on('message', (job) => parentPort.postMessage(runJob(job)));
