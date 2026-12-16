import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
userId:ref("User"), orderId:{...ref("Order",true),unique:true}, customerName:str(true), rating:{type:Number,required:true,min:1,max:5,validate:Number.isInteger}, comment:str(), adminReply:str(), status:enumOf("PENDING APPROVED HIDDEN","PENDING")
}, { timestamps: true, collection: "reviews" });
schema.index({status:1,createdAt:-1});
export default mongoose.model("Review", schema);
