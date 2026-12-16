import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
adminId:ref("Admin",true), action:str(true), resourceType:str(true), resourceId:Schema.Types.ObjectId, previousValue:Schema.Types.Mixed, newValue:Schema.Types.Mixed
}, { timestamps: true, collection: "auditlogs" });
schema.index({adminId:1,createdAt:-1});
export default mongoose.model("AuditLog", schema);
