export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {requireUser,fail} from '@/lib/auth';import {claimDiscord} from '@/lib/store';
export async function POST(){try{const u=await requireUser();return NextResponse.json(await claimDiscord(u.id))}catch(e:any){return fail(e)}}
