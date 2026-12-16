import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Admin, Category, MenuItem, Homepage, RestaurantSettings } from '../models/index.js';

const groups = [
 ['Starters', [['Paneer Tikka',180],['Veg Manchurian',150],['Chicken Tikka',240,'NON_VEG'],['French Fries',100]]],
 ['Main Course', [['Paneer Butter Masala',220],['Dal Tadka',140],['Butter Chicken',280,'NON_VEG'],['Mix Veg',160]]],
 ['Chinese', [['Veg Hakka Noodles',140],['Veg Fried Rice',130],['Chicken Fried Rice',190,'NON_VEG'],['Chilli Paneer',190]]],
 ['Biryani', [['Veg Biryani',160],['Paneer Biryani',190],['Chicken Biryani',230,'NON_VEG'],['Egg Biryani',180,'EGG']]],
 ['Breads', [['Butter Naan',40],['Tandoori Roti',20],['Garlic Naan',60],['Lachha Paratha',50]]],
 ['Beverages', [['Fresh Lime Soda',70],['Cold Coffee',110],['Masala Chaas',50],['Sweet Lassi',80]]],
 ['Desserts', [['Gulab Jamun',60],['Vanilla Ice Cream',70],['Chocolate Brownie',120],['Rasmalai',90]]],
 ['Thali', [['Veg Thali',180],['Special Veg Thali',250],['Chicken Thali',290,'NON_VEG'],['Dal Rice Thali',130]]]
];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let inserted = 0, skipped = 0;
async function ensure(Model, filter, data) {
 const existing = await Model.findOne(filter);
 if (existing) { skipped++; return existing; }
 const doc = new Model(data);
 await doc.validate();
 // Atomic insert-only upsert; never replace existing data.
 const result = await Model.updateOne(filter, {$setOnInsert:doc.toObject()}, {upsert:true, timestamps:false, setDefaultsOnInsert:false, runValidators:true});
 if (result.upsertedCount) inserted++; else skipped++;
 return Model.findOne(filter).orFail();
}
async function main() {
 const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
 const password = process.env.SEED_ADMIN_PASSWORD;
 if (!process.env.MONGODB_URI || !email || !password || password.length < 12 || Buffer.byteLength(password)>72) throw new Error('Set MONGODB_URI, SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (12+ characters, max 72 bytes).');
 await mongoose.connect(process.env.MONGODB_URI);
 if (mongoose.connection.name !== 'restaurant_db') throw new Error('Expected restaurant_db; refusing to seed another database.');
 await Promise.all([Admin,Category,MenuItem,Homepage,RestaurantSettings].map(m=>m.init()));
 await ensure(Admin,{email},{email,name:'Restaurant Owner',passwordHash:await bcrypt.hash(password,12),role:'OWNER',isActive:true});
 await ensure(RestaurantSettings,{key:'main'},{key:'main',restaurantName:process.env.SEED_RESTAURANT_NAME?.trim() || 'Demo Restaurant',description:'Sample restaurant configuration',taxSettings:{enabled:false,rate:0},paymentSettings:{razorpayEnabled:false,payAtRestaurant:true},orderSettings:{takeawayEnabled:true,dineInEnabled:true}});
 const categories=[], featured=[];
 for (const [i,[name,items]] of groups.entries()) {
  const category=await ensure(Category,{slug:slug(name)},{name,slug:slug(name),sortOrder:i,isActive:true});
  categories.push(category._id);
  for (const [j,[item,price,foodType='VEG']] of items.entries()) {
   const menu=await ensure(MenuItem,{slug:slug(item)},{categoryId:category._id,name:item,slug:slug(item),description:`Sample ${item} menu item`,price:price*100,foodType,preparationTime:20,isFeatured:j===0,isAvailable:true,isActive:true});
   if(j===0) featured.push(menu._id);
  }
 }
 await ensure(Homepage,{key:'main'},{key:'main',heroSection:{title:'Fresh Food, Great Moments',subtitle:'Explore our menu and order your favourites.',buttonText:'Order Now'},aboutSection:{title:'About Us',description:'Welcome to our restaurant.'},featuredItems:featured,featuredCategories:categories,offerSection:{title:'Special Offers',enabled:false},gallerySection:{title:'Gallery',enabled:false},reviewSection:{title:'Customer Reviews',enabled:true},sectionOrder:['hero','categories','featured','about','offers','gallery','reviews'],seo:{title:'Restaurant | Digital Menu',description:'Browse our menu and order takeaway or dine in.'}});
 console.log(`Seeding complete: ${inserted} inserted, ${skipped} existing records preserved.`);
 for(const m of [Admin,RestaurantSettings,Category,MenuItem,Homepage]) console.log(`${m.collection.name}: ${await m.countDocuments()}`);
}
try { await main(); } catch(error) { console.error('Seeding failed:',error.name, error.code || '', error.name==='ValidationError'?Object.keys(error.errors).join(', '):'Check configuration, database access and indexes.'); process.exitCode=1; } finally { await mongoose.disconnect(); }
