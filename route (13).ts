export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {requireAdmin,fail} from '@/lib/auth';import {serversOf,listUsers,publicNodes,markSuspended,renewServer} from '@/lib/store';import {exec} from '@/lib/engine';
export async function GET(){try{await requireAdmin();const [rows,users,nodes]=await Promise.all([serversOf(),listUsers(),publicNodes()]);
 return NextResponse.json(rows.map(r=>({id:r.id,uuid:r.uuid,name:r.name,software:r.software,owner:(users.find(u=>u.id===r.ownerId)||{username:'unknown'}).username,node:(nodes.find((n:any)=>n.id===r.nodeId)||{label:'Pterodactyl'} as any).label,renewAt:r.renewAt,suspended:!!r.suspended,engine:r.kind==='engine',memory:r.memory,disk:r.disk})))}catch(e:any){return fail(e)}}
export async function PATCH(req:Request){try{await requireAdmin();const b=await req.json();const rows=await serversOf();const r=rows.find(x=>x.id===b.id);if(!r)throw new Error('Server not found');
 if(b.suspended){await markSuspended(r.id);if(r.kind==='engine'){try{await exec(r.nodeId,'suspend',{uuid:r.uuid})}catch{}}}else{await renewServer(r.id)}
 return NextResponse.json({ok:true})}catch(e:any){return fail(e)}}
