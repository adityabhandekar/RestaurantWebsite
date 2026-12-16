import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {createHash} from 'node:crypto';
import Admin from '../models/Admin.js';
import AdminSession from '../models/AdminSession.js';
import httpError from '../utils/httpError.js';
export const fingerprint=hash=>createHash('sha256').update(hash).digest('hex');
export const publicAdmin=a=>({id:a.id,name:a.name,email:a.email,phone:a.phone,role:a.role,isActive:a.isActive,lastLogin:a.lastLogin});
const dummyHash=bcrypt.hashSync('dummy-password-not-used',12);
export async function login({email,password}){
 const admin=await Admin.findOne({email:email.toLowerCase()}).select('+passwordHash');
 const valid=await bcrypt.compare(password,admin?.passwordHash||dummyHash);
 if(!admin||!valid||!admin.isActive)throw httpError(401,'Invalid credentials');
 const session=new AdminSession({adminId:admin._id,expiresAt:new Date(Date.now()+3600000),credentialHash:fingerprint(admin.passwordHash)});
 const token=jwt.sign({sid:session.id},process.env.JWT_SECRET,{algorithm:'HS256',subject:admin.id,issuer:'restaurant-api',audience:'restaurant-admin',expiresIn:3600});
 await Admin.updateOne({_id:admin._id},{$set:{lastLogin:new Date()}});
 await session.save();
 return {token,tokenType:'Bearer',expiresIn:3600,admin:publicAdmin(await Admin.findById(admin._id))};
}
export async function updateProfile(id,data){const a=await Admin.findOneAndUpdate({_id:id,isActive:true},{$set:data},{new:true,runValidators:true});if(!a)throw httpError(401,'Account unavailable');return publicAdmin(a);}
export async function changePassword(id,{currentPassword,newPassword}){
 const a=await Admin.findById(id).select('+passwordHash');
 if(!a||!a.isActive||!await bcrypt.compare(currentPassword,a.passwordHash))throw httpError(400,'Current password is incorrect');
 const hash=await bcrypt.hash(newPassword,12);
 const result=await Admin.updateOne({_id:id,passwordHash:a.passwordHash,isActive:true},{$set:{passwordHash:hash}},{runValidators:true});
 if(!result.modifiedCount)throw httpError(409,'Account changed; sign in again');
 await AdminSession.updateMany({adminId:id,revokedAt:null},{$set:{revokedAt:new Date()}});
}
export async function logout(id,sid){await AdminSession.updateOne({_id:sid,adminId:id},{$set:{revokedAt:new Date()}});}
