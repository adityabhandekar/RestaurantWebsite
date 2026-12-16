import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import AdminSession from '../models/AdminSession.js';
import {fingerprint} from '../services/adminAuth.js';
export async function authenticateAdmin(req,res,next){
 const deny=()=>res.status(401).json({success:false,message:'Invalid or expired session'});
 const match=/^Bearer ([^\s]+)$/i.exec(req.headers.authorization||'');if(!match)return deny();
 let claims;try{claims=jwt.verify(match[1],process.env.JWT_SECRET,{algorithms:['HS256'],issuer:'restaurant-api',audience:'restaurant-admin'});}catch{return deny();}
 if(!mongoose.isObjectIdOrHexString(claims.sub)||!mongoose.isObjectIdOrHexString(claims.sid))return deny();
 try{const [admin,session]=await Promise.all([Admin.findById(claims.sub).select('+passwordHash'),AdminSession.findOne({_id:claims.sid,adminId:claims.sub,revokedAt:null,expiresAt:{$gt:new Date()}}).select('+credentialHash')]);
 if(!admin?.isActive||!session||session.credentialHash!==fingerprint(admin.passwordHash))return deny();
 req.admin=admin;req.adminSessionId=session.id;next();}catch(e){next(e);}
}
export const authorizeRoles=(...roles)=>(req,res,next)=>{if(!req.admin)return res.status(401).json({success:false,message:'Authentication required'});if(!roles.includes(req.admin.role))return res.status(403).json({success:false,message:'Forbidden'});next();};
