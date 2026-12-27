import 'dotenv/config';
import express from 'express'; import cookie from 'cookie-parser'; import mongoose from 'mongoose';
import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken'; import rateLimit from 'express-rate-limit';
import { v2 as cloudinary } from 'cloudinary';
import { Product, Order, Slide } from './models.js'; import { link, sendMedia } from './whatsapp.js';
const { JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD_HASH, MONGODB_URI, PORT=4000 } = process.env;
if (!JWT_SECRET || !ADMIN_EMAIL || !ADMIN_PASSWORD_HASH || !MONGODB_URI) throw new Error('Fill in server/.env');
const app = express(); app.use(express.json({limit:'8mb'}), cookie());
app.get('/api/health', (req,res)=>res.json({ok:true}));
const fail = (res,code,error) => res.status(code).json({error});
const auth = (req,res,next) => {
  try { jwt.verify(req.cookies.token || req.headers.authorization?.split(' ')[1], JWT_SECRET); next(); }
  catch { fail(res,401,'Please log in'); }
};
const pick = b => Object.fromEntries(['title','sku','category','price','sizes','colors','stock','inStock','offer','image']
  .filter(k=>b[k]!==undefined).map(k=>[k,b[k]]));
async function upload(data) {
  if (data.image?.startsWith('data:image/')) {
    if (!process.env.CLOUDINARY_URL) throw Object.assign(new Error('Set CLOUDINARY_URL or paste an image URL'),{status:400});
    data.image = (await cloudinary.uploader.upload(data.image,{folder:'element'})).secure_url;
  }
  return data;
}
async function uploadSlide(data) {
  if (data.imageUrl?.startsWith('data:image/')) {
    if (!process.env.CLOUDINARY_URL) throw Object.assign(new Error('Set CLOUDINARY_URL or paste an image URL'),{status:400});
    data.imageUrl = (await cloudinary.uploader.upload(data.imageUrl,{folder:'element/slides'})).secure_url;
  }
  return data;
}
app.post('/api/auth/login', rateLimit({windowMs:9e5,limit:10}), async (req,res) => {
  const { email, password } = req.body;
  if (email!==ADMIN_EMAIL || !(await bcrypt.compare(String(password),ADMIN_PASSWORD_HASH))) return fail(res,401,'Wrong email or password');
  res.cookie('token', jwt.sign({role:'admin'},JWT_SECRET,{expiresIn:'8h'}),
    {httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:288e5}).json({ok:true});
});
app.post('/api/auth/logout', (req,res)=>res.clearCookie('token').json({ok:true}));
app.get('/api/auth/me', auth, (req,res)=>res.json({ok:true}));
app.get('/api/products', async (req,res)=>res.json(await Product.find().sort('-createdAt')));
app.get('/api/products/:id', async (req,res)=>{ const p=await Product.findById(req.params.id); p?res.json(p):fail(res,404,'Not found'); });
app.post('/api/products', auth, async (req,res)=>res.status(201).json(await Product.create(await upload(pick(req.body)))));
app.patch('/api/products/:id', auth, async (req,res)=>{
  const p=await Product.findByIdAndUpdate(req.params.id, await upload(pick(req.body)), {new:true,runValidators:true});
  p?res.json(p):fail(res,404,'Not found');
});
app.delete('/api/products/:id', auth, async (req,res)=>{
  const p=await Product.findByIdAndDelete(req.params.id);
  p?res.status(200).json({ok:true,message:'Product deleted'}):fail(res,404,'Product not found');
});
app.get('/api/slides', async (req,res)=>res.json(await Slide.find().sort({order:1,_id:1})));
app.post('/api/slides', auth, async (req,res)=>{
  const {imageUrl,title='',subtitle='',order=0}=req.body;
  res.status(201).json(await Slide.create(await uploadSlide({imageUrl,title,subtitle,order:Number(order)})));
});
app.patch('/api/slides/:id', auth, async (req,res)=>{
  const allowed={};
  for(const key of ['imageUrl','title','subtitle','order']) if(req.body[key]!==undefined) allowed[key]=req.body[key];
  if(allowed.order!==undefined) allowed.order=Number(allowed.order);
  const slide=await Slide.findByIdAndUpdate(req.params.id,await uploadSlide(allowed),{new:true,runValidators:true});
  slide?res.json(slide):fail(res,404,'Slide not found');
});
app.delete('/api/slides/:id', auth, async (req,res)=>{
  const slide=await Slide.findByIdAndDelete(req.params.id);
  slide?res.status(200).json({ok:true,message:'Slide deleted'}):fail(res,404,'Slide not found');
});
app.post('/api/orders/whatsapp-intent', rateLimit({windowMs:6e4,limit:20}), async (req,res)=>{
  const { productId, size, color, quantity, note='' } = req.body;
  const p=await Product.findById(productId), q=Number(quantity);
  if (!p || !p.inStock || p.stock<1) return fail(res,409,'This item is sold out');
  if (!p.sizes.includes(size) || !p.colors.includes(color) || !Number.isInteger(q) || q<1 || q>p.stock)
    return fail(res,400,`Check size, colour and quantity (${p.stock} available)`);
  const o=await Order.create({product:p._id,title:p.title,sku:p.sku,price:p.price,image:p.image,size,color,quantity:q,note:String(note).slice(0,300)});
  sendMedia(o).catch(console.error);
  res.status(201).json({url:link(o),orderId:o._id});
});
app.use((err,req,res,next)=>{ console.error(err); const bad=['ValidationError','CastError'].includes(err.name)||err.code===11000;
  fail(res, err.status||(bad?400:500), bad||err.status?err.message:'Server error'); });
try {
  await mongoose.connect(MONGODB_URI,{serverSelectionTimeoutMS:10000});
  app.listen(PORT,()=>console.log(`API listening on port ${PORT}`));
} catch (error) {
  console.error('Failed to start API:', error.message);
  process.exit(1);
}
