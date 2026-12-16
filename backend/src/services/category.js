import Category from '../models/Category.js';
import httpError from '../utils/httpError.js';
const projection='name slug description image sortOrder isActive createdAt updatedAt';
const notFound=()=>httpError(404,'Category not found');
export async function listCategories({page,limit,status},admin=false){
 const filter=admin?(status==='active'?{isActive:true}:status==='inactive'?{isActive:false}:{}):{isActive:true};
 const [items,total]=await Promise.all([Category.find(filter).select(projection).sort({sortOrder:1,name:1,_id:1}).skip((page-1)*limit).limit(limit).lean(),Category.countDocuments(filter)]);
 return {items,pagination:{page,limit,total,totalPages:Math.ceil(total/limit)}};
}
export async function getCategory(id,admin=false){const doc=await Category.findOne({_id:id,...(admin?{}:{isActive:true})}).select(projection).lean();if(!doc)throw notFound();return doc;}
async function write(fn){try{return await fn();}catch(e){if(e.code===11000)throw httpError(409,'Category slug already exists');if(e.name==='ValidationError')throw httpError(400,'Category validation failed');throw e;}}
export const createCategory=data=>write(async()=>{const doc=await Category.create(data);return getCategory(doc.id,true);});
export const updateCategory=(id,data)=>write(async()=>{const doc=await Category.findByIdAndUpdate(id,{$set:{name:data.name,slug:data.slug,description:data.description??'',sortOrder:data.sortOrder??0,...(data.image?{image:data.image}:{})},...(!data.image?{$unset:{image:1}}:{})},{new:true,runValidators:true}).select(projection).lean();if(!doc)throw notFound();return doc;});
export async function setStatus(id,isActive){const doc=await Category.findByIdAndUpdate(id,{$set:{isActive}},{new:true,runValidators:true}).select(projection).lean();if(!doc)throw notFound();return doc;}
