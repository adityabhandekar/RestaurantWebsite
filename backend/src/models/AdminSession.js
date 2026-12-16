import mongoose from 'mongoose';
const schema = new mongoose.Schema({
 adminId:{type:mongoose.Schema.Types.ObjectId,ref:'Admin',required:true,index:true},
 expiresAt:{type:Date,required:true},
 revokedAt:{type:Date,default:null},
 credentialHash:{type:String,required:true,select:false}
},{timestamps:true,collection:'adminsessions'});
schema.index({expiresAt:1},{expireAfterSeconds:0});
export default mongoose.model('AdminSession',schema);
