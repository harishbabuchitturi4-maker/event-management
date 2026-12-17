const mongoose = require('mongoose');

let memoryServer = null;
let dbMode = 'unconnected';

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventify';
  const allowFallback =
    process.env.ALLOW_MEMORY_DB_FALLBACK !== 'false' &&
    process.env.NODE_ENV !== 'production';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    dbMode = uri.includes('mongodb+srv') ? 'atlas' : 'local_mongodb';
    console.log(`[DB] Connected to MongoDB (${dbMode})`);
    return { mode: dbMode, uri };
  } catch (err) {
    if (!allowFallback) {
      console.error('[DB] MongoDB connection failed:', err.message);
      throw err;
    }

    console.warn(
      `[DB] Primary MongoDB (${uri}) unreachable (${err.message}). Starting in-memory MongoDB fallback for local development...`
    );

    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'eventify',
      },
    });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    dbMode = 'in_memory_fallback';
    console.log('[DB] Connected to in-memory MongoDB fallback');
    return { mode: dbMode, uri: memUri };
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

function getDbStatus() {
  return {
    readyState: mongoose.connection.readyState,
    mode: dbMode,
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null,
  };
}

module.exports = { connectDB, disconnectDB, getDbStatus };
