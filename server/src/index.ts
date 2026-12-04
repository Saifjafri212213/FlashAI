import { createApp } from './app.js';
import { env } from './config/env.js';
import { initDatabase } from './db/store.js';
import { warmWireCaches } from './services/newsService.js';

async function bootstrap() {
  const db = await initDatabase();
  const app = createApp();

  const localHost = process.env.FLASHAI_LISTEN_HOST?.trim() || undefined;
  const ready = () => {
    console.log(
      `[FlashAI API] Listening on http://localhost:${env.port} | DB=${db.connected ? 'MongoDB' : 'Local Demo Store'}`
    );
    // Warm India & Global RSS caches asynchronously so first browser load hits memory immediately
    const refreshArchive = () => void warmWireCaches().catch(error => console.warn('[News archive] Refresh failed:', error));
    refreshArchive();
    // Continue collecting news while the server is running, even without website traffic.
    setInterval(refreshArchive, 5 * 60 * 1000).unref();
  };
  if (localHost) app.listen(env.port, localHost, ready);
  else app.listen(env.port, ready);
}

bootstrap().catch((err) => {
  console.error('Failed to start FlashAI API:', err);
  process.exit(1);
});
