import express from 'express';
import {z} from 'zod';
import Notification from '../models/Notification.js';
import {authenticateAdmin,authorizeRoles} from '../middleware/adminAuth.js';
import {historyFilter,eventView} from '../services/orderNotifications.js';
import error from '../utils/httpError.js';
const router=express.Router();
router.use(authenticateAdmin,authorizeRoles('OWNER','ADMIN','STAFF'));
router.use((req,res,next)=>{res.set('Cache-Control','no-store');next();});
router.get('/',async(req,res)=>{
 const q=z.object({page:z.coerce.number().int().min(1).max(10000).default(1),limit:z.coerce.number().int().min(1).max(100).default(30),unread:z.enum(['true','false']).optional()}).safeParse(req.query);if(!q.success)throw error(400,'Invalid query');
 const {page,limit,unread}=q.data,filter={...historyFilter,...(unread==='true'?{readAt:null}:{})};
 const [rows,total,unreadCount]=await Promise.all([Notification.find(filter).sort({createdAt:-1,_id:-1}).skip((page-1)*limit).limit(limit).lean(),Notification.countDocuments(filter),Notification.countDocuments({...historyFilter,readAt:null})]);
 res.json({success:true,data:{items:rows.map(n=>({...eventView(n),readAt:n.readAt??null})),pagination:{page,limit,total,totalPages:Math.ceil(total/limit)},unreadCount}});
});
router.patch('/:id/read',async(req,res)=>{if(!/^[a-f0-9]{24}$/i.test(req.params.id))throw error(400,'Invalid ID');const filter={...historyFilter,_id:req.params.id};const n=await Notification.findOneAndUpdate({...filter,readAt:null},{$set:{readAt:new Date(),readBy:req.admin.id}},{new:true})||await Notification.findOne(filter);if(!n)throw error(404,'Notification not found');res.json({success:true,data:{...eventView(n),readAt:n.readAt}});});
export default router;
