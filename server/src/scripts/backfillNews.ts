import { importHistoricalNews } from '../services/historicalNews.js';
import { newsArchive } from '../services/newsArchive.js';

async function main() {
  const [q, from, to] = process.argv.slice(2);
  if (!q || !from || !to) throw new Error('Usage: npx tsx src/scripts/backfillNews.ts "topic" YYYY-MM-DD YYYY-MM-DD');
  const result = await importHistoricalNews({q,from,to});
  console.log(JSON.stringify({returned:result.stories.length, archived:await newsArchive.count(), providers:result.providers},null,2));
  if (!result.providers.some(p => p.status === 'ok')) process.exitCode = 1;
}
main().catch(error => { console.error(error instanceof Error ? error.message : 'Backfill failed'); process.exitCode=1; });
