import mongoose from 'mongoose';
const { Schema, model } = mongoose;
export const CATEGORIES = ['Shirts','T-Shirts','Trousers & Denim','Outerwear'];
export const Product = model('Product', new Schema({
  title:{type:String,required:true,trim:true}, sku:{type:String,required:true,unique:true},
  category:{type:String,enum:CATEGORIES,required:true}, price:{type:Number,required:true,min:0},
  sizes:{type:[String],validate:v=>v.length>0}, colors:{type:[String],default:['As pictured']},
  stock:{type:Number,default:0,min:0}, inStock:{type:Boolean,default:true},
  offer:{type:String,trim:true,maxLength:40,default:''},
  image:{type:String,required:true,match:/^https?:\/\//}
},{timestamps:true}));
export const Order = model('Order', new Schema({
  product:{type:Schema.Types.ObjectId,ref:'Product'}, title:String, sku:String, size:String, color:String,
  quantity:Number, price:Number, note:String, image:String, status:{type:String,default:'pending_whatsapp'}
},{timestamps:true}));

export const Slide = model('Slide', new Schema({
  imageUrl:{type:String,required:true,match:/^https?:\/\/|^data:image\//},
  title:{type:String,trim:true,default:''},
  subtitle:{type:String,trim:true,default:''},
  order:{type:Number,default:0}
},{timestamps:true}));
