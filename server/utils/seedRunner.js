const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabaseIfEmpty } = require('./seedData');

(async () => {
  try {
    await connectDB();
    const res = await seedDatabaseIfEmpty();
    console.log('[SeedRunner]', res);
  } catch (err) {
    console.error('[SeedRunner] Failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
})();
