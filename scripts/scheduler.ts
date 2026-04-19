// This script is meant to be run via pm2 or node directly to process the queue in the background.
import { processSyncQueue } from '../src/lib/server/sync-processor';

console.log('Starting SavyGo POS Background Scheduler...');

const INTERVAL_MS = 60 * 1000; // 1 minute

async function run() {
  try {
    const result = await processSyncQueue(100);
    if (result.processed > 0) {
      console.log(`[${new Date().toISOString()}] Sync Worker: Processed ${result.processed} items. (Completed: ${result.completed}, Skipped: ${result.skipped}, Failed: ${result.failed})`);
    } else {
      console.log(`[${new Date().toISOString()}] Sync Worker: No pending items.`);
    }
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Sync Worker Error:`, error);
  }
}

// Initial run
run();

// Scheduling
setInterval(run, INTERVAL_MS);
