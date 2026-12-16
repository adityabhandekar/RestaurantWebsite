import MenuItem from '../models/MenuItem.js';
import Category from '../models/Category.js';
import httpError from '../utils/httpError.js';
const projection='categoryId name slug description price images foodType variants addOns preparationTime isAvailable isFeatured isBestseller isActive createdAt updatedAt';
const missing=()=>httpError(404,'Menu item not found');
const populate=q=>q.select(projection).populate('categoryId','name slug isActive').lean();
async function categoryExists(id){if(!await Category.exists({_id:id}))throw httpError(400,'Category does not exist');}
async function write(fn){try{return await fn();}catch(e){if(e.code===11000)throw httpError(409,'Menu item slug already exists');if(e.name==='ValidationError')throw httpError(400,'Menu item validation failed');throw e;}}
export async function list(q,admin){const f={};if(!admin){f.isActive=true;f.isAvailable=true;const ids=await Category.distinct('_id',{isActive:true,...(q.categoryId?{_id:q.categoryId}:{})});f.categoryId={$in:ids};}else{if(q.categoryId)f.categoryId=q.categoryId;if(q.status&&q.status!=='all')f.isActive=q.status==='active';if(q.available!==undefined)f.isAvailable=q.available;}
if(q.foodType)f.foodType=q.foodType;if(q.featured!==undefined)f.isFeatured=q.featured;if(q.bestseller!==undefined)f.isBestseller=q.bestseller;if(q.minPrice!==undefined||q.maxPrice!==undefined)f.price={...(q.minPrice!==undefined?{$gte:q.minPrice}:{}),...(q.maxPrice!==undefined?{$lte:q.maxPrice}:{})};if(q.search){const s=q.search.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');f.$or=[{name:{$regex:s,$options:'i'}},{description:{$regex:s,$options:'i'}}];}const sorts={name:{name:1},price_asc:{price:1},price_desc:{price:-1},newest:{createdAt:-1}};const [items,total]=await Promise.all([populate(MenuItem.find(f).sort({...sorts[q.sort],_id:1}).skip((q.page-1)*q.limit).limit(q.limit)),MenuItem.countDocuments(f)]);return {items,pagination:{page:q.page,limit:q.limit,total,totalPages:Math.ceil(total/q.limit)}};}
export async function get(id,admin){const doc=await populate(MenuItem.findOne({_id:id,...(!admin?{isActive:true,isAvailable:true}:{})}));if(!doc||(!admin&&!doc.categoryId?.isActive))throw missing();return doc;}
export const create=data=>write(async()=>{await categoryExists(data.categoryId);const doc=await MenuItem.create(data);return get(doc.id,true);});
export const update=(id,data)=>write(async()=>{await categoryExists(data.categoryId);const doc=await MenuItem.findByIdAndUpdate(id,{$set:data},{new:true,runValidators:true});if(!doc)throw missing();return get(id,true);});
export const setFlag=(id,field,value)=>write(async()=>{const doc=await MenuItem.findByIdAndUpdate(id,{$set:{[field]:value}},{new:true,runValidators:true});if(!doc)throw missing();return get(id,true);});
