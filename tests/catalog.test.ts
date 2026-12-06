import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateProduct,fetchPartner,publicProduct} from '../lib/catalog.ts';
const product={id:'supplier-1',name:'Partner keyboard',description:'REST fixture',price:39.95,currency:'EUR',stock:8,category:'Accessories',updatedAt:'2026-12-06T12:00:00Z'};
test('money is stored in integer cents and mapped to contract',()=>{const p=validateProduct(product);assert.equal(p.priceCents,3995);assert.equal(publicProduct({...p,id:'1'}).price,39.95);});
test('invalid stock, price, currency, and name are rejected',()=>{for(const bad of [{stock:-1},{stock:1.2},{price:NaN},{price:-1},{price:1.123},{name:' '},{currency:'eu'}])assert.throws(()=>validateProduct({...product,...bad}));});
test('missing partner is explicitly pending',async()=>assert.equal((await fetchPartner(undefined)).status,'not_configured'));
test('valid partner response is consumed through HTTPS',async()=>{let calls=0;const r=await fetchPartner('https://supplier.example/api/products',async(url,options)=>{calls++;assert.equal(String(url),'https://supplier.example/api/products');assert.equal(options?.redirect,'manual');assert.ok(options?.signal);return Response.json({products:[product]});});assert.equal(calls,1);assert.equal(r.status,'connected');assert.equal(r.products[0].name,product.name);});
test('HTTP errors, network failure, malformed JSON and invalid contracts degrade gracefully',async()=>{for(const response of [()=>Promise.resolve(new Response('down',{status:503})),()=>Promise.reject(Error('offline')),()=>Promise.resolve(new Response('{bad')),()=>Promise.resolve(Response.json({items:[]})),()=>Promise.resolve(Response.json({products:[{...product,stock:-1}]}))]){const r=await fetchPartner('https://supplier.example/api/products',response);assert.equal(r.status,'unavailable');assert.deepEqual(r.products,[]);}});
test('non-HTTPS partner configuration is rejected before fetch',async()=>{let called=false;const r=await fetchPartner('http://localhost/api/products',async()=>{called=true;return Response.json({products:[]});});assert.equal(called,false);assert.equal(r.status,'unavailable');});
test('oversized response is rejected',async()=>{const r=await fetchPartner('https://supplier.example/api/products',async()=>new Response('x'.repeat(1000001)));assert.equal(r.status,'unavailable');});

test('partner response after five seconds is allowed for a cold start',async()=>{
 const result=await fetchPartner('https://supplier.example/api/products',async(_url,options)=>{
  await new Promise<void>((resolve,reject)=>{
   const timer=setTimeout(resolve,5100);
   options?.signal?.addEventListener('abort',()=>{clearTimeout(timer);reject(options.signal?.reason);},{once:true});
  });
  return Response.json({products:[product]});
 });
 assert.equal(result.status,'connected');
});
test('an aborted partner request degrades gracefully',async()=>{
 const result=await fetchPartner('https://supplier.example/api/products',async()=>{throw new DOMException('Timed out','TimeoutError');});
 assert.equal(result.status,'unavailable');assert.deepEqual(result.products,[]);
});

test('partner redirect is rejected without following its destination',async()=>{
 let requests=0;
 const result=await fetchPartner('https://supplier.example/api/products',async(_url,options)=>{
  requests++;assert.equal(options?.redirect,'manual');
  return new Response(null,{status:302,headers:{Location:'https://other.example/products'}});
 });
 assert.equal(requests,1);assert.equal(result.status,'unavailable');
});
