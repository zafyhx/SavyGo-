import { processSyncQueue } from '../src/lib/server/sync-processor';
import { db } from '../src/lib/server/db';

const intervalMs = Number(process.env.SYNC_INTERVAL_MS || 15000);
const batchSize = Number(process.env.SYNC_BATCH_SIZE || 50);

let running = false;

async function runCycle() {
  if (running) return;
  running = true;

  try {
    const result = await processSyncQueue(batchSize);
    if (result.processed > 0) {
      console.log(
        `[sync-worker] processed=${result.processed} completed=${result.completed} skipped=${result.skipped} failed=${result.failed}`
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[sync-worker] cycle failed: ${message}`);
  } finally {
    running = false;
  }
}

async function shutdown(signal: string, timer: NodeJS.Timeout) {
  console.log(`[sync-worker] received ${signal}, shutting down...`);
  clearInterval(timer);
  await db.$disconnect();
  process.exit(0);
}

async function main() {
  console.log(`[sync-worker] starting with interval=${intervalMs}ms batchSize=${batchSize}`);
  await runCycle();
  const timer = setInterval(() => {
    void runCycle();
  }, intervalMs);

  process.on('SIGINT', () => {
    void shutdown('SIGINT', timer);
  });

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM', timer);
  });
}

void main();
