import {gasGet,resultArray,normalizeService} from '@/lib/apps-script';import {Service} from '@/types/service';import {jsonError} from '@/lib/auth';
export const revalidate=60;
export async function GET(){try{const data=await gasGet<unknown>('getServices',{}, {revalidate:60,tags:['services']});const services=resultArray<unknown>(data,'services').map(normalizeService) as Service[];return Response.json({services:services.filter(s=>String(s.status).toLowerCase()==='active')},{headers:{'Cache-Control':'public, s-maxage=60, stale-while-revalidate=120'}})}catch(e){return jsonError(e)}}
