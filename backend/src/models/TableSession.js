import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
tableId:ref("Table",true), sessionNumber:{type:String,required:true,unique:true}, customerCount:{type:Number,min:1,required:true,validate:Number.isInteger}, status:enumOf("OPEN CLOSED","OPEN"), openedBy:ref("Admin",true), closedBy:ref("Admin"), openedAt:{type:Date,default:Date.now}, closedAt:Date
}, { timestamps: true, collection: "tablesessions" });
schema.index({tableId:1},{unique:true,partialFilterExpression:{status:"OPEN"}});
export default mongoose.model("TableSession", schema);
