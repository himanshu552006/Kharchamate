import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

try {
  await connectDB(env.mongoUri);
  app.listen(env.port, () => console.log(`KharchaMate API on http://localhost:${env.port}`));
} catch (err) {
  console.error('Startup failed:', err.message);
  process.exit(1);
}
