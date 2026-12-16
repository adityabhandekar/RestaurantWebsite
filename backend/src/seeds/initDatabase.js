import 'dotenv/config';
import mongoose from 'mongoose';
import * as models from '../models/index.js';
try {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
  await mongoose.connect(process.env.MONGODB_URI);
  if (mongoose.connection.name !== 'restaurant_db') throw new Error('Expected restaurant_db');
  for (const [name, Model] of Object.entries(models)) {
    await Model.createCollection();
    await Model.createIndexes();
    console.log(`${name}: ${Model.collection.name} ready`);
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
finally { await mongoose.disconnect(); }
