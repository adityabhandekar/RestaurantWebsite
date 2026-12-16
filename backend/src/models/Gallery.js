import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
title:str(true), imageUrl:str(true), publicId:String, category:enumOf("FOOD INTERIOR EVENTS OTHER","OTHER"), sortOrder:{type:Number,min:0,default:0}, isActive:{type:Boolean,default:true}
}, { timestamps: true, collection: "galleries" });

export default mongoose.model("Gallery", schema);
