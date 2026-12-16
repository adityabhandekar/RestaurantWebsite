import mongoose from "mongoose";
const { Schema } = mongoose;
const ref = (model, required = false) => ({ type: Schema.Types.ObjectId, ref: model, required });
const money = (required = true) => ({ type: Number, required, min: 0, validate: Number.isSafeInteger });
const str = (required = false) => ({ type: String, required, trim: true, maxlength: 2000 });
const enumOf = (values, value) => ({ type: String, enum: values.split(" "), required: true, ...(value ? { default: value } : {}) });

const schema = new Schema({
key:{type:String,enum:["main"],default:"main",unique:true,required:true}, heroSection:{title:String,subtitle:String,imageUrl:String,buttonText:String}, aboutSection:{title:String,description:String,imageUrl:String}, featuredItems:[ref("MenuItem")], featuredCategories:[ref("Category")], offerSection:{title:String,enabled:Boolean}, gallerySection:{title:String,enabled:Boolean}, reviewSection:{title:String,enabled:Boolean}, sectionOrder:[String], seo:{title:String,description:String}
}, { timestamps: true, collection: "homepages" });

export default mongoose.model("Homepage", schema);
