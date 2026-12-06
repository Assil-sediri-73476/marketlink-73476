import {env} from 'cloudflare:workers';
import {fetchPartner} from '@/lib/catalog';
import {json} from '@/lib/server-catalog';
export async function GET(){return json(await fetchPartner((env as unknown as Record<string,string>).PARTNER_API_URL));}
