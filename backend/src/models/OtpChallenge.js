import mongoose from 'mongoose';
const schema=new mongoose.Schema({phone:{type:String,required:true,unique:true},expiresAt:{type:Date,required:true},attempts:{type:Number,default:0},consumed:{type:Boolean,default:false}},{timestamps:true});
schema.index({expiresAt:1},{expireAfterSeconds:0});
export default mongoose.model('OtpChallenge',schema);
