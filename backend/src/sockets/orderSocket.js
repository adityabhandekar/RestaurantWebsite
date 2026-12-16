import {Server} from 'socket.io';
import {createHash} from 'node:crypto';
import Notification from '../models/Notification.js';
import Order from '../models/Order.js';
import {authenticateAdmin} from '../middleware/adminAuth.js';
import {eventView,historyFilter} from '../services/orderNotifications.js';
const hash=v=>createHash('sha256').update(v).digest('hex');
async function authorized(auth){
 if(auth?.type==='admin'&&typeof auth.token==='string'&&auth.token.length<4096){
  return new Promise(resolve=>{const req={headers:{authorization:`Bearer ${auth.token}`}};const res={status(){return this;},json(){resolve(false);}};authenticateAdmin(req,res,e=>resolve(!e&&['OWNER','ADMIN','STAFF'].includes(req.admin?.role)));});
 }
 if(auth?.type==='customer'&&typeof auth.orderId==='string'&&/^[a-f0-9]{24}$/i.test(auth.orderId)&&typeof auth.trackingToken==='string'&&/^[a-f0-9]{64}$/i.test(auth.trackingToken))return Boolean(await Order.exists({_id:auth.orderId,trackingTokenHash:hash(auth.trackingToken)}));
 return false;
}
export function attachOrderSocket(server){
 const io=new Server(server,{cors:{origin:process.env.CLIENT_URL},allowRequest:(req,cb)=>cb(null,!req.headers.origin||req.headers.origin===process.env.CLIENT_URL),maxHttpBufferSize:8192});
 io.use(async(socket,next)=>{try{if(!await authorized(socket.handshake.auth))return next(new Error('Unauthorized'));next();}catch{next(new Error('Unauthorized'));}});
 io.on('connection',socket=>{socket.emit('notifications:sync',{reason:'connected'});});
 // Database change stream only observes committed transactions; every process sees events.
 let stream, retry, stopped=false, chain=Promise.resolve();
 function start(){if(stopped)return;stream=Notification.watch([{$match:{operationType:'insert','fullDocument.channel':'IN_APP','fullDocument.recipient':'ADMIN'}}]);
 stream.on('change',change=>{const n=change.fullDocument;if(!n?.payload?.orderId)return;chain=chain.then(async()=>{for(const socket of io.sockets.sockets.values()){try{const a=socket.handshake.auth;if(a.type==='customer'&&a.orderId!==n.payload.orderId)continue;if(!await authorized(a)){socket.disconnect(true);continue;}socket.emit(a.type==='admin'?'order:notification':'order:updated',eventView(n));}catch{socket.disconnect(true);}}}).catch(()=>{});});
 let failed=false;const restart=()=>{if(failed||stopped)return;failed=true;stream.close().catch(()=>{});retry=setTimeout(()=>{start();io.emit('notifications:sync',{reason:'stream-reconnected'});},3000);};stream.on('error',restart);stream.on('close',restart);}
 start();
 const timer=setInterval(async()=>{for(const socket of io.sockets.sockets.values()){try{if(!await authorized(socket.handshake.auth))socket.disconnect(true);}catch{socket.disconnect(true);}}},30000);timer.unref();
 server.on('close',()=>{stopped=true;clearInterval(timer);clearTimeout(retry);stream?.close().catch(()=>{});});return io;
}
