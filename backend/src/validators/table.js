import {z} from 'zod';
export const id=z.string().regex(/^[a-fA-F0-9]{24}$/);
export const token=z.string().regex(/^[a-f0-9]{64}$/);
export const table=z.object({tableNumber:z.string().trim().min(1).max(40),tableName:z.string().trim().max(200).default(''),capacity:z.number().int().min(1).max(100)}).strict();
export const status=z.object({status:z.enum(['AVAILABLE','OCCUPIED','INACTIVE'])}).strict();
export const query=z.object({page:z.coerce.number().int().min(1).max(10000).default(1),limit:z.coerce.number().int().min(1).max(100).default(20),status:z.enum(['AVAILABLE','OCCUPIED','INACTIVE']).optional()}).strict();
