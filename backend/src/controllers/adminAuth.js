import * as service from '../services/adminAuth.js';
const wrap=fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res)).catch(next);
export const login=wrap(async(req,res)=>res.json({success:true,data:await service.login(req.validated)}));
export const profile=wrap(async(req,res)=>res.json({success:true,data:service.publicAdmin(req.admin)}));
export const updateProfile=wrap(async(req,res)=>res.json({success:true,data:await service.updateProfile(req.admin.id,req.validated)}));
export const changePassword=wrap(async(req,res)=>{await service.changePassword(req.admin.id,req.validated);res.json({success:true,message:'Password changed. Sign in again.'});});
export const logout=wrap(async(req,res)=>{await service.logout(req.admin.id,req.adminSessionId);res.json({success:true,message:'Logged out'});});
