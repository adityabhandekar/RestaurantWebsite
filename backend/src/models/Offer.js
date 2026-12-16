import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
title:str(true), description:str(), banner:{url:String,publicId:String}, discountType:enumOf("PERCENTAGE FIXED"), discountValue:money(), minimumOrderAmount:{...money(),default:0}, applicableItems:[ref("MenuItem")], startDate:{type:Date,required:true}, endDate:{type:Date,required:true}, isActive:{type:Boolean,default:true}
}, { timestamps: true, collection: "offers" });
schema.pre("validate",function(){if(this.discountType==="PERCENTAGE"&&this.discountValue>100)this.invalidate("discountValue","Percentage exceeds 100");if(this.endDate<=this.startDate)this.invalidate("endDate","End must follow start");});
export default mongoose.model("Offer", schema);
