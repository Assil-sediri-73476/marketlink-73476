import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8787';
const token=process.env.ADMIN_TOKEN||readFileSync('.dev.vars','utf8').match(/^ADMIN_TOKEN=(.+)$/m)?.[1].trim();
const product={name:'CRUD verification item',description:'Temporary automated verification',price:12.34,currency:'EUR',stock:4,category:'Test'};
const headers={'Content-Type':'application/json',Authorization:`Bearer ${token}`};
let id;
try {
 assert.equal((await fetch(base+'/api/health')).status,200);
 assert.equal((await fetch(base+'/api/products',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(product)})).status,401);
 assert.equal((await fetch(base+'/api/products',{method:'POST',headers,body:JSON.stringify({...product,price:-1})})).status,400);
 const created=await fetch(base+'/api/products',{method:'POST',headers,body:JSON.stringify(product)});assert.equal(created.status,201);const data=await created.json();id=data.id;assert.equal(data.price,12.34);
 assert.equal((await (await fetch(base+'/api/products/'+id)).json()).name,product.name);
 const updated=await fetch(base+'/api/products/'+id,{method:'PUT',headers,body:JSON.stringify({...product,name:'Updated verification item',stock:7})});assert.equal(updated.status,200);assert.equal((await updated.json()).stock,7);
 const list=await (await fetch(base+'/api/products')).json();assert.ok(list.products.some(p=>p.id===id));
 assert.equal((await fetch(base+'/api/products/'+id,{method:'DELETE'})).status,401);
 assert.equal((await fetch(base+'/api/products/'+id,{method:'DELETE',headers})).status,204);
 assert.equal((await fetch(base+'/api/products/'+id)).status,404);id=null;
 assert.equal((await fetch(base+'/api/external-products')).status,200);
 console.log('PASS: health, public reads, authentication, validation, create, read, update, list, delete, missing ID, external endpoint.');
} finally {if(id)await fetch(base+'/api/products/'+id,{method:'DELETE',headers});}
