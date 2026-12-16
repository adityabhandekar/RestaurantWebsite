import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
tableNumber:{type:String,required:true,unique:true,trim:true}, tableName:str(), capacity:{type:Number,required:true,min:1,validate:Number.isInteger}, qrToken:{type:String,required:true,unique:true,default:()=>randomBytes(32).toString("hex")}, qrCodeUrl:String, status:enumOf("AVAILABLE OCCUPIED INACTIVE","AVAILABLE"), isActive:{type:Boolean,default:true}
}, { timestamps: true, collection: "tables" });

export default mongoose.model("Table", schema);
