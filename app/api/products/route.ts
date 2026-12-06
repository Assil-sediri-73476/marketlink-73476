import {getDb} from '@/db';
import {products} from '@/db/schema';
import {publicProduct,validateProduct} from '@/lib/catalog';
import {authorized,json} from '@/lib/server-catalog';
export async function GET(){try{return json({products:(await getDb().select().from(products)).map(publicProduct)});}catch{return json({error:'Database temporarily unavailable.'},503);}}
export async function POST(request:Request){
 if(!authorized(request))return json({error:'Administrator token required.'},401);
 let input;try{input=validateProduct(await request.json());}catch(e){return json({error:e instanceof Error?e.message:'Invalid product.'},400);}
 try{const row={...input,id:crypto.randomUUID(),updatedAt:new Date().toISOString()};await getDb().insert(products).values(row);return json(publicProduct(row),201);}catch{return json({error:'Database temporarily unavailable.'},503);}
}
