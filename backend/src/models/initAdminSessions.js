import 'dotenv/config';
import mongoose from 'mongoose';
import AdminSession from './AdminSession.js';
try {await mongoose.connect(process.env.MONGODB_URI);await AdminSession.createCollection();await AdminSession.createIndexes();console.log('adminsessions ready');}catch(e){console.error('Session initialization failed:',e.name,e.code||'');process.exitCode=1;}finally{await mongoose.disconnect();}
