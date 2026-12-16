import {randomBytes} from 'node:crypto';
import QRCode from 'qrcode';
import Table from '../models/Table.js';
import TableSession from '../models/TableSession.js';
import httpError from '../utils/httpError.js';
const projection='tableNumber tableName capacity status isActive createdAt updatedAt';
const missing=()=>httpError(404,'Table not found');
async function write(fn){try{return await fn();}catch(e){if(e.code===11000)throw httpError(409,'Table number or QR token already exists');if(e.name==='ValidationError')throw httpError(400,'Table validation failed');throw e;}}
export async function list(q){const f=q.status?{status:q.status}:{};const [items,total]=await Promise.all([Table.find(f).select(projection).sort({tableNumber:1,_id:1}).skip((q.page-1)*q.limit).limit(q.limit).lean(),Table.countDocuments(f)]);return {items,pagination:{page:q.page,limit:q.limit,total,totalPages:Math.ceil(total/q.limit)}};}
export async function get(id){const doc=await Table.findById(id).select(projection).lean();if(!doc)throw missing();return doc;}
export async function lookup(token){const doc=await Table.findOne({qrToken:token,isActive:true,status:{$ne:'INACTIVE'}}).select('tableNumber tableName capacity').lean();if(!doc)throw missing();return doc;}
export const create=data=>write(async()=>{const doc=await Table.create({...data,status:'AVAILABLE',isActive:true});return get(doc.id);});
async function guard(id){const doc=await get(id);if(await TableSession.exists({tableId:id,status:'OPEN'}))throw httpError(409,'Close the open table session first');return doc;}
export const update=(id,data)=>write(async()=>{await guard(id);const doc=await Table.findByIdAndUpdate(id,{$set:data},{new:true,runValidators:true});if(!doc)throw missing();return get(id);});
export const setStatus=(id,status)=>write(async()=>{await guard(id);if(status==='OCCUPIED')throw httpError(409,'Occupied status requires an open dining session');const doc=await Table.findByIdAndUpdate(id,{$set:{status,isActive:status!=='INACTIVE'}},{new:true,runValidators:true});if(!doc)throw missing();return get(id);});
function qrLink(token){let u;try{u=new URL(process.env.QR_BASE_URL||process.env.CLIENT_URL);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.search||u.hash)throw Error();}catch{throw httpError(503,'Configure QR_BASE_URL with a valid frontend URL');}return u.href.replace(/\/+$/,'')+'/dine-in/'+token;}
export async function qr(id){const doc=await Table.findOne({_id:id,isActive:true,status:{$ne:'INACTIVE'}}).select('qrToken').lean();if(!doc)throw missing();const url=qrLink(doc.qrToken);const png=await QRCode.toBuffer(url,{type:'png',width:512,margin:4,errorCorrectionLevel:'M'});return {url,png};}
export const regenerate=id=>write(async()=>{await guard(id);const doc=await Table.findOneAndUpdate({_id:id,isActive:true,status:{$ne:'INACTIVE'}},{$set:{qrToken:randomBytes(32).toString('hex')},$unset:{qrCodeUrl:1}},{new:true,runValidators:true});if(!doc)throw missing();return get(id);});
