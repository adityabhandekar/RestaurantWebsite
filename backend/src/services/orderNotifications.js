import Notification from '../models/Notification.js';
export const visibleOrder = o => o.paymentChannel !== 'ONLINE' || o.paymentStatus === 'PAID';
export async function recordOrderEvent(o,event,session){
 const name=o.customerDetails.name;
 const ready=['READY_TO_SERVE','READY_FOR_PICKUP'].includes(o.orderStatus);
 const message=event==='ORDER_PLACED'?`${name} placed an order`:event==='PAYMENT_PAID'?`Payment received for ${name}`:ready?`${name}, your order is ready!`:`${name}: ${o.orderStatus}`;
 const payload={orderId:String(o._id),orderNumber:o.orderNumber,customerName:name,orderType:o.orderType,orderStatus:o.orderStatus,paymentStatus:o.paymentStatus,paymentMethod:o.paymentMethod,totalAmount:o.totalAmount,items:o.items.map(i=>({name:i.name,quantity:i.quantity,variant:i.variant,addOns:i.addOns.map(a=>a.name)}))};
 await Notification.create([{orderId:o._id,recipient:'ADMIN',channel:'IN_APP',event,message,status:'QUEUED',payload}],{session});
}
export const historyFilter={channel:'IN_APP',recipient:'ADMIN','payload.orderId':{$exists:true}};
export function eventView(n){return {id:String(n._id),event:n.event,message:n.message,order:n.payload,createdAt:n.createdAt};}
