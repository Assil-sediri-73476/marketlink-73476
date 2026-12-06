export type Product = { id: string; name: string; description: string; price: number; currency: string; stock: number; category: string; updatedAt: string };
export function validateProduct(value: unknown) {
 const p=value as Record<string,unknown>;
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Expected a product object.');
 for(const [key,max] of [['name',120],['description',2000],['category',80]] as const){
 if(typeof p[key]!=='string'||(p[key] as string).length>max||(key!=='description'&&!(p[key] as string).trim()))throw Error(`Invalid ${key}.`);
 }
 if(typeof p.price!=='number'||!Number.isFinite(p.price)||p.price<0||p.price>1000000||Math.abs(p.price*100-Math.round(p.price*100))>0.00001)throw Error('Price must be between 0 and 1,000,000 with at most two decimal places.');
 if(!Number.isSafeInteger(p.stock)||(p.stock as number)<0||(p.stock as number)>1000000)throw Error('Stock must be a whole number between 0 and 1,000,000.');
 if(typeof p.currency!=='string'||!/^[A-Z]{3}$/.test(p.currency))throw Error('Currency must be a three-letter uppercase code.');
 return {name:(p.name as string).trim(),description:(p.description as string).trim(),category:(p.category as string).trim(),priceCents:Math.round(p.price*100),currency:p.currency,stock:p.stock as number};
}
export function publicProduct(row:{priceCents:number}&Record<string,unknown>){const {priceCents,...rest}=row;return {...rest,price:priceCents/100};}
export async function fetchPartner(url:string|undefined,fetcher:typeof fetch=fetch){
 if(!url)return {status:'not_configured',products:[],message:'Partner connection has not been configured yet.'};
 try{
 const target=new URL(url);if(target.protocol!=='https:'||target.username||target.password)throw Error('Invalid partner URL');
 const response=await fetcher(target,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(60000),redirect:'manual'});
 if(!response.ok)throw Error(`Partner returned HTTP ${response.status}`);
 const reader=response.body?.getReader();if(!reader)throw Error('Empty response');
 let text='',size=0;const decoder=new TextDecoder();
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>1000000){await reader.cancel();throw Error('Response too large');}text+=decoder.decode(value,{stream:true});}
 text+=decoder.decode();const data=JSON.parse(text);
 if(!Array.isArray(data.products)||data.products.length>500)throw Error('Invalid response');
 const products=data.products.map((p:Product)=>{validateProduct(p);if(typeof p.id!=='string'||!p.id||typeof p.updatedAt!=='string')throw Error('Invalid product');return p;});
 return {status:'connected',products,message:'Products retrieved through your partner’s REST API.'};
 }catch(error){console.error('Partner API request failed:',error instanceof Error?error.message:'Unknown error');return {status:'unavailable',products:[],message:'Partner products are temporarily unavailable. Your local catalog is still working.'};}
}

