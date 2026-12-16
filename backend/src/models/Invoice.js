import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
invoiceNumber:{type:String,required:true,unique:true}, orderId:{...ref("Order",true),unique:true}, restaurantDetails:{type:Schema.Types.Mixed,required:true}, customerDetails:Schema.Types.Mixed, items:{type:[Schema.Types.Mixed],validate:v=>v.length>0}, subtotal:money(), discount:{...money(),default:0}, taxDetails:{amount:money(),gstNumber:String}, totalAmount:money(), paymentDetails:Schema.Types.Mixed, pdfUrl:String, issuedAt:{type:Date,default:Date.now}
}, { timestamps: true, collection: "invoices" });

export default mongoose.model("Invoice", schema);
