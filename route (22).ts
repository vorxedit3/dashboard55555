export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {getSettings,publicNodes,nodeUsage} from '@/lib/store';
const SW:any={paper:1,purpur:1,fabric:1,forge:1,vanilla:1,bds:1};
export async function GET(){const s=await getSettings();const nodes:any[]=await publicNodes();const use=await nodeUsage();
 nodes.forEach(n=>{const u=use[n.id];if(u){n.servers=u.servers;n.ramUsed=u.ram;n.full=u.full}});
 const real=nodes.filter(n=>n.kind==='local'||n.kind==='remote');
 if(real.length>1)nodes.push({id:'auto',label:'Auto',logo:'/grass.svg',location:'Best node with free space',isDefault:false,kind:'auto',full:real.every(n=>n.full)});
 const games=s.games.map(g=>({...g,logo:g.logo||'/grass.svg',softwares:g.softwares.map(x=>({...x,logo:x.logo||(SW[x.id]?'/sw/'+x.id+'.svg':'/grass.svg')}))}));
 return NextResponse.json({siteLogo:s.siteLogo||null,siteName:s.siteName,discordUrl:s.discordUrl,free:s.free,games,nodes})}
