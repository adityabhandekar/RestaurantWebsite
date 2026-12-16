import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
orderNumber:{type:String,required:true,unique:true}, userId:ref("User"), offerId:ref("Offer"), customerDetails:{name:str(true),phone:str()}, orderType:enumOf("TAKEAWAY DINE_IN"), items:{type:[new Schema({menuItemId:ref("MenuItem",true),name:str(true),variant:String,quantity:{type:Number,required:true,min:1,validate:Number.isSafeInteger},unitPrice:money(),addOns:[{name:str(true),price:money()}],totalPrice:money(),instructions:str()},{_id:false})],validate:v=>v.length>0}, subtotal:money(), discount:{...money(),default:0}, taxAmount:{...money(),default:0}, totalAmount:money(), currency:enumOf("INR","INR"), paymentMethod:enumOf("CASH CARD UPI RAZORPAY PAY_AT_RESTAURANT"), paymentChannel:enumOf("COUNTER ONLINE","COUNTER"), paymentStatus:enumOf("PENDING PAID FAILED REFUNDED PARTIALLY_REFUNDED","PENDING"), orderStatus:enumOf("PLACED CONFIRMED PREPARING READY_FOR_PICKUP READY_TO_SERVE COLLECTED SERVED COMPLETED REJECTED CANCELLED","PLACED"), statusHistory:[{status:String,at:{type:Date,default:Date.now},changedBy:ref("Admin")}], specialInstructions:str(), pickupTime:Date, cancellationReason:str(), trackingTokenHash:{type:String,select:false}, idempotencyKey:{type:String,required:true,unique:true}
}, { timestamps: true, collection: "orders" });
schema.index({userId:1,createdAt:-1}); schema.index({orderStatus:1,createdAt:-1});
schema.pre("validate", function(){if(this.items.reduce((s,i)=>s+i.totalPrice,0)!==this.subtotal) this.invalidate("subtotal","Item totals mismatch"); if(this.discount>this.subtotal||this.subtotal-this.discount+this.taxAmount!==this.totalAmount) this.invalidate("totalAmount","Invalid total");});
export default mongoose.model("Order", schema);
