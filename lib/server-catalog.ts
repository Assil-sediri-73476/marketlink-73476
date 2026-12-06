import {env} from 'cloudflare:workers';
import {timingSafeEqual} from 'node:crypto';
export function authorized(request:Request){
 const token=(env as unknown as Record<string,string>).ADMIN_TOKEN;
 const provided=request.headers.get('authorization')?.replace(/^Bearer /,'')??'';
 return Boolean(token&&token.length>=24&&Buffer.byteLength(provided)===Buffer.byteLength(token)&&timingSafeEqual(Buffer.from(provided),Buffer.from(token)));
}
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
