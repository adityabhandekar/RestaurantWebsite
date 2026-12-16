import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
categoryId:ref("Category",true), name:str(true), slug:{type:String,required:true,unique:true,lowercase:true,trim:true}, description:str(true), price:money(), images:[{url:str(true),publicId:String}], foodType:enumOf("VEG NON_VEG EGG"), variants:[{name:str(true),price:money()}], addOns:[{name:str(true),price:money()}], preparationTime:{type:Number,min:0,validate:Number.isInteger}, isAvailable:{type:Boolean,default:true}, isFeatured:{type:Boolean,default:false}, isBestseller:{type:Boolean,default:false}, isActive:{type:Boolean,default:true}
}, { timestamps: true, collection: "menuitems" });
schema.index({categoryId:1,isAvailable:1,isActive:1});
export default mongoose.model("MenuItem", schema);
