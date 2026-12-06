import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const own='https://marketlink-empire-files.amusedacorn32.chatgpt.site';
const partner='https://vistula-marketplace-73180.onrender.com';
const token=readFileSync('.dev.vars','utf8').match(/^ADMIN_TOKEN=(.+)$/m)?.[1].trim();
const headers={'Content-Type':'application/json',Authorization:`Bearer ${token}`};
async function read(url){const response=await fetch(url,{signal:AbortSignal.timeout(70000)});assert.equal(response.status,200);return response.json();}
async function fromPartner(){const data=await read(partner+'/api/external-products');assert.equal(data.available,true);assert.equal(data.fromCache,false);return data.products;}
const local=await read(own+'/api/products');
const theirs=await read(partner+'/api/products');
const external=await read(own+'/api/external-products');
assert.equal(external.status,'connected');assert.ok(theirs.products.length>0);
for(const p of theirs.products){const found=external.products.find(x=>x.id===p.id);assert.ok(found);for(const field of ['name','description','price','currency','stock','category'])assert.equal(found[field],p[field]);}
const remote=await fromPartner();for(const p of local.products)assert.ok(remote.some(x=>x.id===p.id&&x.name===p.name&&x.price===p.price));
console.log(`PASS: both live backends consume the other API (${local.products.length} own products, ${theirs.products.length} partner products).`);
const product={name:'Assil integration verification '+Date.now(),description:'Temporary record created by student 73476 integration test',price:12.34,currency:'EUR',stock:4,category:'Verification'};
let id;
try{
 const created=await fetch(own+'/api/products',{method:'POST',headers,body:JSON.stringify(product)});assert.equal(created.status,201);id=(await created.json()).id;
 assert.ok((await fromPartner()).some(p=>p.id===id&&p.name===product.name));
 const update=await fetch(own+'/api/products/'+id,{method:'PUT',headers,body:JSON.stringify({...product,stock:7,name:product.name+' updated'})});assert.equal(update.status,200);
 assert.ok((await fromPartner()).some(p=>p.id===id&&p.stock===7&&p.name.endsWith(' updated')));
 const removed=await fetch(own+'/api/products/'+id,{method:'DELETE',headers});assert.equal(removed.status,204);
 assert.ok(!(await fromPartner()).some(p=>p.id===id));id=null;
 console.log('PASS: create/update/delete on Assil app is reflected live on Mohamed app; test record removed.');
}finally{if(id){const cleanup=await fetch(own+'/api/products/'+id,{method:'DELETE',headers});assert.ok([204,404].includes(cleanup.status));}}
