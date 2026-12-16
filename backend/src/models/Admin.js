import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
name: str(true), email: {type:String, required:true, lowercase:true, trim:true, unique:true, match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/}, phone:str(), passwordHash:{type:String,required:true,select:false,match:/^\$2[aby]\$/}, role:enumOf("OWNER ADMIN STAFF","STAFF"), isActive:{type:Boolean,default:true}, lastLogin:Date
}, { timestamps: true, collection: "admins" });

export default mongoose.model("Admin", schema);
