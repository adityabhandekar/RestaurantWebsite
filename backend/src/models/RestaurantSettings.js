import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
key:{type:String,enum:["main"],default:"main",unique:true,required:true}, restaurantName:str(true), logo:{url:String,publicId:String}, description:str(), address:{street:String,city:String,state:String,pincode:String}, phone:str(), email:str(), socialLinks:{instagram:String,facebook:String,youtube:String}, openingHours:[{day:{type:Number,min:0,max:6,required:true},open:String,close:String,closed:Boolean}], googleMapsUrl:String, gstNumber:String, fssaiNumber:String, taxSettings:{enabled:{type:Boolean,default:false},rate:{type:Number,min:0,max:100,default:0}}, paymentSettings:{razorpayEnabled:{type:Boolean,default:false},payAtRestaurant:{type:Boolean,default:true}}, orderSettings:{takeawayEnabled:{type:Boolean,default:true},dineInEnabled:{type:Boolean,default:true}}, policies:{privacy:String,terms:String,refund:String}
}, { timestamps: true, collection: "restaurantsettings" });

export default mongoose.model("RestaurantSettings", schema);
