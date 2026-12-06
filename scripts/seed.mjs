import {readFileSync} from 'node:fs';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8787';
const token=process.env.ADMIN_TOKEN||readFileSync('.dev.vars','utf8').match(/^ADMIN_TOKEN=(.+)$/m)?.[1].trim();
const items=[
 {name:'Studio Wireless Headphones',description:'Comfortable over-ear headphones for focused work and everyday listening.',price:79.90,stock:18,category:'Audio'},
 {name:'Everyday Canvas Backpack',description:'A lightweight daily carry with a padded laptop sleeve and thoughtful storage.',price:49.50,stock:25,category:'Bags'},
 {name:'Minimal Desk Lamp',description:'Warm, adjustable lighting for a calm and productive workspace.',price:34.95,stock:12,category:'Workspace'},
];
const existing=await (await fetch(base+'/api/products')).json();
for(const p of items){if(existing.products.some(x=>x.name===p.name))continue;const r=await fetch(base+'/api/products',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({...p,currency:'EUR'})});if(!r.ok)throw Error(`Seed failed: ${r.status}`);}
console.log('Sample local products are ready.');
