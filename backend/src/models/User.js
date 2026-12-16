import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
name:str(), phone:{type:String,required:true,unique:true,match:/^\+[1-9]\d{7,14}$/}, email:str(), isVerified:{type:Boolean,default:false}, isActive:{type:Boolean,default:true}, lastLogin:Date
}, { timestamps: true, collection: "users" });

export default mongoose.model("User", schema);
