import {z} from 'zod';
import error from './httpError.js';
export const parse=(s,v)=>{const r=s.safeParse(v);if(!r.success)throw error(400,'Invalid input: '+r.error.issues.map(i=>i.path.join('.')).join(', '));return r.data;};
export const send=(res,data,status=200)=>res.status(status).json({success:true,data});
export const oid=z.string().regex(/^[a-f0-9]{24}$/i);
