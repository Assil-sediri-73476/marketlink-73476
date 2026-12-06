import {getDb} from '@/db';
import {sql} from 'drizzle-orm';
export async function GET(){try{await getDb().run(sql`SELECT 1`);return Response.json({status:'ok',database:'connected'});}catch{return Response.json({status:'unavailable'},{status:503});}}
