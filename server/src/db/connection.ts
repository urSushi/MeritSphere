import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { seedMongoDB } from './seedMongo.js';

dotenv.config();

let isConnected = false;
let databaseType = 'Standalone MongoDB';
let activeUri = '';

export async function connectMongoDB() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return { isConnected: true, databaseType, activeUri };
  }

  const primaryUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/meritsphere';

  // 1. Attempt connection to primary configured URI
  try {
    const isRemote = !primaryUri.includes('127.0.0.1') && !primaryUri.includes('localhost');
    console.log(`[MongoDB] Attempting connection to: ${isRemote ? primaryUri.replace(/:([^:@]+)@/, ':****@') : primaryUri}...`);
    await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: isRemote ? 15000 : 2500,
      connectTimeoutMS: isRemote ? 15000 : 3000
    });
    isConnected = true;
    databaseType = isRemote ? 'Remote MongoDB Atlas Cluster' : 'Local MongoDB Server (Port 27017)';
    activeUri = isRemote ? primaryUri.replace(/:([^:@]+)@/, ':****@') : primaryUri;
    console.log(`[MongoDB] Connected successfully: ${databaseType}`);
    await seedMongoDB();
    return { isConnected: true, databaseType, activeUri };
  } catch (err: any) {
    console.warn(`[MongoDB] Standalone MongoDB server offline (${err.message || 'connection failed'}).`);
  }

  // 2. Fallback to Embedded MongoMemoryServer for guaranteed zero-config reliability
  try {
    console.log(`[MongoDB] Starting embedded MongoDB engine (mongodb-memory-server)...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create({
      instance: {
        dbName: 'meritsphere'
      }
    });

    const cleanup = async () => {
      try {
        await mongoose.disconnect();
        await mongod.stop();
      } catch (e) {
        // ignore
      }
    };
    process.once('SIGINT', cleanup);
    process.once('SIGTERM', cleanup);

    const memoryUri = mongod.getUri();
    await mongoose.connect(memoryUri);
    isConnected = true;
    databaseType = 'Embedded MongoDB Engine (v7.x In-Memory)';
    activeUri = memoryUri;
    console.log(`[MongoDB] Connected successfully to Embedded MongoDB Engine at: ${memoryUri}`);
    await seedMongoDB();
    return { isConnected: true, databaseType, activeUri };
  } catch (fallbackErr: any) {
    console.error(`[MongoDB] Critical: Failed to initialize database:`, fallbackErr);
    throw fallbackErr;
  }
}

export function getDatabaseStatus() {
  return {
    connected: isConnected && mongoose.connection.readyState === 1,
    engine: 'MongoDB',
    type: databaseType,
    modelsCount: Object.keys(mongoose.models).length,
    readyState: mongoose.connection.readyState
  };
}
