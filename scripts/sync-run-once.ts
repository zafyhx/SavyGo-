import { processSyncQueue } from '../src/lib/server/sync-processor';
import { db } from '../src/lib/server/db';

async function main() {
  const limit = Number(process.env.SYNC_BATCH_SIZE || 50);
  const result = await processSyncQueue(limit);
  console.log(result);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
