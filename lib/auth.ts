import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
import {cookies} from 'next/headers';

export const cookieName='cb_admin_session';
const sessionSeconds=8*60*60;
function credentials(){return {username:process.env.ADMIN_USERNAME,password:process.env.ADMIN_PASSWORD}}
function signingKey(){const {password}=credentials();return password?createHash('sha256').update(`canine-boutique-admin-session:${password}`).digest():null}
export function adminConfigured(){const {username,password}=credentials();return Boolean(username&&password&&signingKey())}
export function matchesAdminCredentials(username:string,password:string){const configured=credentials();if(!configured.username||!configured.password)return false;const equal=(a:string,b:string)=>timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());return equal(username,configured.username)&&equal(password,configured.password)}
export function createSessionToken(username:string){const key=signingKey();if(!key)throw new Error('Admin authentication is not configured.');const payload=Buffer.from(JSON.stringify({sub:username,exp:Math.floor(Date.now()/1000)+sessionSeconds})).toString('base64url');const signature=createHmac('sha256',key).update(payload).digest('base64url');return `${payload}.${signature}`}
export function validSessionToken(token:string|null|undefined){if(!token)return false;const key=signingKey();if(!key)return false;const parts=token.split('.');if(parts.length!==2)return false;const expected=createHmac('sha256',key).update(parts[0]).digest();let provided:Buffer;try{provided=Buffer.from(parts[1],'base64url')}catch{return false}if(provided.length!==expected.length||!timingSafeEqual(provided,expected))return false;try{const payload=JSON.parse(Buffer.from(parts[0],'base64url').toString('utf8')) as {sub?:string;exp?:number};return payload.sub===credentials().username&&typeof payload.exp==='number'&&payload.exp>Date.now()/1000}catch{return false}}
export async function session(){return (await cookies()).get(cookieName)?.value||null}
export async function requireSession(){const token=await session();if(!validSessionToken(token))throw new Error('Unauthorized');return credentials().username!}
export function requireGasSecret(){const secret=process.env.GAS_API_SECRET;if(!secret||secret.startsWith('REPLACE_')||secret==='YOUR_EXISTING_SECRET')throw new Error('Google Sheets admin operations are not configured.');return secret}
export async function jsonError(error:unknown){const msg=error instanceof Error?error.message:'Request failed';return Response.json({error:msg},{status:msg==='Unauthorized'?401:502})}
