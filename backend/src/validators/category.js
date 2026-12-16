import { z } from 'zod';
const image = z.object({url:z.string().url().max(2000).refine(v=>/^https?:\/\//i.test(v),'Use HTTP(S) URL'),publicId:z.string().max(500).optional()}).strict();
const fields = z.object({name:z.string().trim().min(1).max(200),slug:z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(200),description:z.string().trim().max(2000).optional(),image:image.optional(),sortOrder:z.number().int().min(0).max(100000).optional()}).strict();
export const createCategory=fields;
export const updateCategory=fields;
export const statusCategory=z.object({isActive:z.boolean()}).strict();
export const categoryId=z.string().regex(/^[a-fA-F0-9]{24}$/);
export const listQuery=z.object({page:z.coerce.number().int().min(1).max(10000).default(1),limit:z.coerce.number().int().min(1).max(100).default(20),status:z.enum(['active','inactive','all']).optional()}).strict();
