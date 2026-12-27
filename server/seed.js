import 'dotenv/config'; import mongoose from 'mongoose'; import { Product } from './models.js';
await mongoose.connect(process.env.MONGODB_URI);
const rows=[['Oxford Shirt','Shirts',1299],['Linen Resort Shirt','Shirts',1499],['Heavyweight Tee','T-Shirts',699],
['Striped Polo Tee','T-Shirts',899],['Straight Denim','Trousers & Denim',1799],['Pleated Trouser','Trousers & Denim',1599],
['Denim Jacket','Outerwear',2499],['Coach Jacket','Outerwear',2199]];
for (const [i,[title,category,price]] of rows.entries()) {
  const sku=`EL-${101+i}`, stock=i===7?0:12;
  await Product.updateOne({sku},{$setOnInsert:{title,sku,category,price,stock,inStock:stock>0,
    sizes:category==='Trousers & Denim'?['30','32','34','36']:['S','M','L','XL'],colors:['As pictured'],
    image:`https://placehold.co/800x1000/C9D6E8/033D8C/png?text=${encodeURIComponent(title)}`}},{upsert:true});
}
await mongoose.disconnect(); console.log('Seeded');
