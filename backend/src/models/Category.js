import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
name:str(true), slug:{type:String,required:true,unique:true,lowercase:true,trim:true}, description:str(), image:{url:String,publicId:String}, sortOrder:{type:Number,default:0,min:0}, isActive:{type:Boolean,default:true}
}, { timestamps: true, collection: "categories" });

export default mongoose.model("Category", schema);
