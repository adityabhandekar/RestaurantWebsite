import {z} from 'zod';
const password=z.string().min(12).refine(v=>Buffer.byteLength(v)<=72,'Password exceeds 72 bytes');
export const login=z.object({email:z.string().trim().email().max(254),password:z.string().min(1).refine(v=>Buffer.byteLength(v)<=72)}).strict();
export const profile=z.object({name:z.string().trim().min(1).max(120).optional(),phone:z.string().trim().regex(/^\+?[0-9]{7,15}$/).optional()}).strict().refine(v=>Object.keys(v).length>0,'Provide at least one field');
export const changePassword=z.object({currentPassword:z.string().min(1).refine(v=>Buffer.byteLength(v)<=72),newPassword:password}).strict().refine(v=>v.currentPassword!==v.newPassword,'Choose a different password');
