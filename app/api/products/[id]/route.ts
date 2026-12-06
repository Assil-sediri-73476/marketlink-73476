import {getDb} from '@/db';
import {products} from '@/db/schema';
import {eq} from 'drizzle-orm';
import {publicProduct,validateProduct} from '@/lib/catalog';
import {authorized,json} from '@/lib/server-catalog';
type Context={params:Promise<{id:string}>};
export async function GET(_:Request,{params}:Context){try{const {id}=await params;const [row]=await getDb().select().from(products).where(eq(products.id,id));return row?json(publicProduct(row)):json({error:'Product not found.'},404);}catch{return json({error:'Database temporarily unavailable.'},503);}}
export async function PUT(request:Request,{params}:Context){
 if(!authorized(request))return json({error:'Administrator token required.'},401);
 let input;try{input=validateProduct(await request.json());}catch(e){return json({error:e instanceof Error?e.message:'Invalid product.'},400);}
 try{const {id}=await params;const [row]=await getDb().update(products).set({...input,updatedAt:new Date().toISOString()}).where(eq(products.id,id)).returning();return row?json(publicProduct(row)):json({error:'Product not found.'},404);}catch{return json({error:'Database temporarily unavailable.'},503);}
}
export async function DELETE(request:Request,{params}:Context){if(!authorized(request))return json({error:'Administrator token required.'},401);try{const {id}=await params;const rows=await getDb().delete(products).where(eq(products.id,id)).returning();return rows.length?new Response(null,{status:204}):json({error:'Product not found.'},404);}catch{return json({error:'Database temporarily unavailable.'},503);}}
