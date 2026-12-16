import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
orderId:ref("Order"), userId:ref("User"), recipient:str(true), channel:enumOf("WHATSAPP SMS IN_APP"), event:str(true), message:str(), providerMessageId:String, status:enumOf("QUEUED SENT DELIVERED FAILED","QUEUED"), retryCount:{type:Number,min:0,default:0}, sentAt:Date, payload:Schema.Types.Mixed, readAt:Date, readBy:ref("Admin")
}, { timestamps: true, collection: "notifications" });
schema.index({status:1,createdAt:1});
schema.index({channel:1,recipient:1,createdAt:-1,_id:-1});
schema.index({orderId:1,channel:1,createdAt:-1});
export default mongoose.model("Notification", schema);
