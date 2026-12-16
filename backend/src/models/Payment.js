import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
orderId:ref("Order",true), paymentNumber:{type:String,required:true,unique:true}, amount:money(), currency:enumOf("INR","INR"), method:enumOf("RAZORPAY CASH UPI CARD"), channel:enumOf("COUNTER ONLINE","COUNTER"), status:enumOf("PENDING PAID FAILED REFUNDED PARTIALLY_REFUNDED","PENDING"), gatewayLock:String, razorpayOrderId:String, razorpayPaymentId:String, refunds:[{refundId:String,amount:money(),status:String}], refundedAmount:{...money(),default:0}, recordedBy:ref("Admin"), paidAt:Date
}, { timestamps: true, collection: "payments" });
schema.index({orderId:1}); schema.index({razorpayOrderId:1},{unique:true,partialFilterExpression:{razorpayOrderId:{$type:"string"}}}); schema.index({razorpayPaymentId:1},{unique:true,partialFilterExpression:{razorpayPaymentId:{$type:"string"}}}); schema.pre("validate",function(){if(this.refundedAmount>this.amount)this.invalidate("refundedAmount","Refund exceeds payment");});
export default mongoose.model("Payment", schema);
