"use client";
import {useEffect,useRef,useState} from 'react';
import Shell from '@/components/Shell';import ServerHead,{sx} from '@/components/ServerHead';
const fmt=(b:number)=>b>1073741824?(b/1073741824).toFixed(2)+' GiB':b>1048576?(b/1048576).toFixed(2)+' MiB':(b/1024).toFixed(2)+' KiB';
const strip=(s:string)=>s.replace(/\u001b\[[0-9;?]*[a-zA-Z]/g,'').replace(/\r/g,'');
function Spark(p:{d:number[];max:number}){const w=300,h=110;const m=Math.max(p.max,1);const pts=p.d.map((v,i)=>((i/Math.max(p.d.length-1,1))*w)+','+(h-(Math.min(v,m)/m)*(h-8)-4)).join(' ');
 return <svg viewBox={'0 0 '+w+' '+h} preserveAspectRatio="none"><defs><linearGradient id="gg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d97757" stopOpacity=".45"/><stop offset="1" stopColor="#d97757" stopOpacity="0"/></linearGradient></defs>{p.d.length>1&&<g><polygon points={'0,'+h+' '+pts+' '+w+','+h} fill="url(#gg)"/><polyline points={pts} fill="none" stroke="#eca583" strokeWidth="2"/></g>}</svg>}
export default function ServerPage({params}:{params:{id:string}}){
 const [lines,setLines]=useState<string[]>([]);const [cmd,setCmd]=useState('');const [err,setErr]=useState('');const [st,setSt]=useState<any>({});const [cpu,setCpu]=useState<number[]>([]);const [mem,setMem]=useState<number[]>([]);const [net,setNet]=useState<number[]>([]);const [state,setState]=useState('offline');const [info,setInfo]=useState<any>(null);
 const [filter,setFilter]=useState('all');const [q,setQ]=useState('');const [hist,setHist]=useState<string[]>([]);const [hi,setHi]=useState(-1);const [crack,setCrack]=useState<boolean|null>(null);const [note,setNote]=useState('');const [copied,setCopied]=useState(false);
 const ws=useRef<WebSocket|null>(null);const loc=useRef(false);const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{const f=()=>fetch('/api/servers').then(r=>r.json()).then(l=>{if(Array.isArray(l))setInfo(l.find((s:any)=>s.uuid===params.id))}).catch(()=>{});f();const t=setInterval(f,6000);return()=>clearInterval(t)},[params.id]);
 useEffect(()=>{let dead=false;let sock:WebSocket|null=null;let retry:any;const cleanup:(()=>void)[]=[];
  function startLocal(){loc.current=true;sx(params.id,{op:'fs.read',path:'server.properties'}).then((d:any)=>{const m=/^online-mode=(.*)$/m.exec(d.text);setCrack(m?m[1].trim()==='false':null)}).catch(()=>{});let es:EventSource|null=null;const open=()=>{es=new EventSource('/api/servers/'+params.id+'/console');es.onopen=()=>setLines([]);es.onmessage=(m:MessageEvent)=>{try{setLines(x=>x.slice(-400).concat(strip(String(JSON.parse(m.data)))))}catch{}};es.onerror=()=>{if(es)es.close();if(!dead)retry=setTimeout(open,3000)}};open();
   const poll=async()=>{try{const r=await fetch('/api/servers/'+params.id+'/stats');const s=await r.json();if(r.ok){setSt(s);setState(s.state);setCpu(x=>x.slice(-40).concat(s.cpu_absolute));setMem(x=>x.slice(-40).concat(s.memory_bytes));setNet(x=>x.slice(-40).concat((s.network&&s.network.rx_bytes)||0))}}catch{}};poll();const iv=setInterval(poll,2000);cleanup.push(()=>{if(es)es.close();clearInterval(iv)})}
  async function token(){const r=await fetch('/api/servers/'+params.id+'/websocket');const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not get console access');return d.data}
  async function connect(){try{const d=await token();setErr('');if(d.local){startLocal();return}sock=new WebSocket(d.socket);ws.current=sock;
   sock.onopen=()=>sock&&sock.send(JSON.stringify({event:'auth',args:[d.token]}));
   sock.onmessage=async(m)=>{let p:any;try{p=JSON.parse(m.data)}catch{return}const a=p.args||[];
    if(p.event==='auth success'){sock&&sock.send(JSON.stringify({event:'send logs',args:[null]}));sock&&sock.send(JSON.stringify({event:'send stats',args:[null]}))}
    else if(p.event==='console output')setLines(x=>x.slice(-400).concat(strip(String(a[0]))+'\n'))
    else if(p.event==='status')setState(a[0])
    else if(p.event==='stats'){try{const s=JSON.parse(a[0]);setSt(s);setCpu(x=>x.slice(-40).concat(s.cpu_absolute));setMem(x=>x.slice(-40).concat(s.memory_bytes));setNet(x=>x.slice(-40).concat((s.network&&s.network.rx_bytes)||0))}catch{}}
    else if(p.event==='token expiring'||p.event==='token expired'){try{const n=await token();sock&&sock.send(JSON.stringify({event:'auth',args:[n.token]}))}catch{}}
    else if(p.event==='daemon error'||p.event==='jwt error')setErr(String(a[0]))};
   sock.onclose=()=>{if(!dead)retry=setTimeout(connect,3000)};sock.onerror=()=>{setErr('Console connection failed. In Wings config.yml set allowed_origins to include this site, then restart Wings.')}}
   catch(e:any){setErr(e.message);if(!dead)retry=setTimeout(connect,8000)}}
  connect();return()=>{dead=true;clearTimeout(retry);sock&&sock.close();cleanup.forEach(f=>f())}},[params.id]);
 useEffect(()=>{if(box.current)box.current.scrollTop=box.current.scrollHeight},[lines]);
 const send=(e:any)=>{e.preventDefault();if(!cmd.trim())return;setHist(h=>[cmd,...h].slice(0,30));setHi(-1);if(loc.current){const c=cmd;setCmd('');setLines(x=>x.concat('> '+c+'\n'));fetch('/api/servers/'+params.id+'/command',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({command:c})}).then(async r=>{const d=await r.json().catch(()=>({}));const o=r.ok?String(d.out||'').replace(/\u001b\[[0-9;]*m/g,'').replace(/\u00a7./g,'').trim():(d.error||'Command failed');setLines(x=>x.concat((o||'(command sent)')+'\n'))}).catch(()=>setLines(x=>x.concat('Command failed: network error\n')));return}ws.current&&ws.current.send(JSON.stringify({event:'send command',args:[cmd]}));setCmd('')};
 const power=(s:string)=>{if(loc.current){fetch('/api/servers/'+params.id+'/power',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({signal:s})});return}ws.current&&ws.current.send(JSON.stringify({event:'set state',args:[s]}))};
 const limit=st.memory_limit_bytes||1;const pl=st.players||null;
 const rows=lines.join('').split('\n').filter(t=>t.trim().length&&!/Thread RCON Client/.test(t));
 const kindOf=(t:string)=>/\bWARN(ING)?\b/.test(t)?'warn':/\b(ERROR|SEVERE)\b|Exception/.test(t)?'err':'';
 const warns=rows.filter(t=>kindOf(t)==='warn').length;
 const shown=rows.filter(t=>(filter==='all'||kindOf(t)==='warn')&&(!q||t.toLowerCase().includes(q.toLowerCase()))).slice(-500);
 const live=state==='running'||state==='starting';
 const ts=(t:string)=>{const m=/^(\[\d{2}:\d{2}:\d{2}\]|\d{4}-\d{2}-\d{2}T[\d:.]+Z)/.exec(t);return m?[m[1],t.slice(m[1].length)]:['',t]};
 const toggleCrack=async()=>{if(crack===null)return;const nv=!crack;setCrack(nv);try{const d=await sx(params.id,{op:'fs.read',path:'server.properties'});const t=/^online-mode=.*$/m.test(d.text)?d.text.replace(/^online-mode=.*$/m,'online-mode='+(nv?'false':'true')):d.text+'\nonline-mode='+(nv?'false':'true')+'\n';await sx(params.id,{op:'fs.write',path:'server.properties',text:t});setNote('Saved. Restart the server to apply.')}catch(e:any){setCrack(!nv);setNote(e.message)}};
 const cell=(label:string,big:any,sub:any,data:number[],max:number)=><div className="hc"><div className="hc-h"><span>{label}</span><small>{data.length>2?sub:'No samples yet'}</small></div><div className="hc-b"><b>{big}</b>{data.length>2&&<div className="mini"><Spark d={data} max={max}/></div>}</div></div>;
 const addr=info&&info.address;const up=Math.floor((st.uptime||0)/1000);
 return <Shell active="overview" crumb={info?info.name:'Server'}>
  <ServerHead id={params.id} active="console"/>
  {err&&<div className="g" style={{padding:14,marginBottom:14,color:'#e0705f'}}>{err}</div>}
  {info&&info.claim&&!info.address&&<div className="claimbar">🌐 <span>Get your free server address: claim your playit.gg tunnel. The address appears here by itself afterwards.</span><a className="pv-btn cta sm" href={info.claim} target="_blank" rel="noreferrer">Claim address</a></div>}
  <div className="ov-grid"><div>
   <div className="cpanel"><div className="cp-h"><div><b>Console</b><span className={'live '+(live?'on':'')}>{live?'Live':'Offline'}</span></div><a href={'/dashboard/servers/'+params.id+'/files'}>Files →</a></div>
    <div className="cp-f"><div className="fpills"><a className={filter==='all'?'on':''} onClick={()=>setFilter('all')}>All logs</a><a className={filter==='warn'?'on':''} onClick={()=>setFilter('warn')}>Warnings {warns}</a></div><div className="csearch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search logs…"/></div></div>
    <div className="clog" ref={box}>{shown.length===0&&<div className="ln dim">{live?'Waiting for output…':'Server is offline. Press ▶ to start it.'}</div>}{shown.map((t,i)=>{const k=kindOf(t);const [a,b]=ts(t);return <div key={i} className={'ln '+k}>{a&&<span className="t">{a}</span>}{b}</div>})}</div>
    <form className="cmdbar" onSubmit={send}><span>›</span><input value={cmd} onChange={e=>setCmd(e.target.value)} onKeyDown={e=>{if(e.key==='ArrowUp'&&hist.length){const n=Math.min(hi+1,hist.length-1);setHi(n);setCmd(hist[n]);e.preventDefault()}if(e.key==='ArrowDown'){const n=hi-1;setHi(n);setCmd(n>=0?hist[n]:'');e.preventDefault()}}} placeholder="Run a command, e.g. say Welcome to the server"/><a className="hist" onClick={()=>{if(hist.length){const n=Math.min(hi+1,hist.length-1);setHi(n);setCmd(hist[n])}}}>↑ history</a><button className="runb">Run</button></form></div>
   <div className="charts2"><div className="chc"><h5><span className="h5l"><img className="ico" src="/icons/cpu.png" alt=""/>CPU Load</span><span>{(st.cpu_absolute||0).toFixed(1)}%</span></h5><div className="chb"><Spark d={cpu} max={Math.max(100,...cpu)}/></div></div><div className="chc"><h5><span className="h5l"><img className="ico" src="/icons/ram.png" alt=""/>Memory</span><span>{fmt(st.memory_bytes||0)}</span></h5><div className="chb"><Spark d={mem} max={limit}/></div></div><div className="chc"><h5>Network<span>{fmt((st.network&&st.network.rx_bytes)||0)}</span></h5><div className="chb"><Spark d={net} max={Math.max(1,...net)}/></div></div></div>
  </div>
  <div className="side-col">
   <div className="pwr"><button className="pb go" disabled={live||(info&&info.suspended)} onClick={()=>power('start')}>▶ Start</button><button className="pb" disabled={!live} onClick={()=>power('restart')}>↻ Restart</button><button className="pb stop" disabled={!live} onClick={()=>power('stop')}>■ Shutdown</button></div>
   <div className="specs">
    <div className="sp"><div className="spi">⌁</div><div style={{minWidth:0,flex:1}}><small>Address</small>{addr?<b className="adr" onClick={()=>{navigator.clipboard&&navigator.clipboard.writeText(addr);setCopied(true);setTimeout(()=>setCopied(false),1500)}}>{addr}<em>{copied?'copied ✓':'copy'}</em></b>:<b className="dim">{info&&info.tunnelHint?info.tunnelHint:'Offline'}</b>}</div></div>
    <div className="sp"><div className={'spi '+(live?'':'red')}>⏻</div><div><small>Uptime</small><b className={live?'':'dim'}>{live?(Math.floor(up/3600)+'h '+Math.floor(up%3600/60)+'m '+(up%60)+'s'):'Offline'}</b></div></div>
    <div className="sp"><div className="spi"><img className="ico" src="/icons/cpu.png" alt=""/></div><div><small>CPU Load</small><b className={live?'':'dim'}>{live?(st.cpu_absolute||0).toFixed(2)+'%'+' / '+(info?info.cpu:75)+'%':'Offline'}</b></div></div>
    <div className="sp"><div className="spi"><img className="ico" src="/icons/ram.png" alt=""/></div><div><small>Memory</small><b className={live?'':'dim'}>{live?fmt(st.memory_bytes||0)+' / '+(info?(info.memory>=1024?(info.memory/1024)+' GiB':info.memory+' MiB'):'—'):'Offline'}</b></div></div>
    <div className="sp"><div className="spi"><img className="ico" src="/icons/disk.png" alt=""/></div><div><small>Disk</small><b>{fmt(st.disk_bytes||0)} <em>/ {info?(info.disk>=1024?Math.round(info.disk/1024)+' GiB':info.disk+' MiB'):'—'}</em></b></div></div>
   </div>
   <div className="acard"><div className="ac-h"><b>Players online</b><small>{pl?pl.online:0} / {pl&&pl.max?pl.max:10}</small></div>
    {pl&&pl.names&&pl.names.length>0?<div className="plist">{pl.names.map((n:string)=><div key={n} className="pl1"><img src={'https://minotar.net/helm/'+n+'/32'} alt=""/>{n}</div>)}</div>:<div className="empty2"><b>Nobody is on right now</b><small>Players show up here as they join.</small></div>}</div>
   {crack!==null&&<div className="acard"><div className="trow"><div><b>Cracked players</b><small>Players without a paid Minecraft account</small></div><div className={'tgl '+(crack?'on':'')} onClick={toggleCrack}><i/></div></div>{note&&<div className="note" style={{padding:'0 18px 12px'}}>{note}</div>}<p className="hint">In Minecraft, open Multiplayer, choose Add Server and paste the address.</p></div>}
  </div></div>
 </Shell>}
