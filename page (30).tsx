"use client";
import {useEffect,useRef,useState} from 'react';
import Shell from '@/components/Shell';import ServerHead,{sx} from '@/components/ServerHead';
const fmt=(b:number)=>b>=1073741824?(b/1073741824).toFixed(1)+' GiB':b>=1048576?(b/1048576).toFixed(1)+' MiB':b>=1024?Math.round(b/1024)+' KiB':b+' B';
const TEXT=/\.(txt|yml|yaml|json|properties|log|cfg|conf|toml|md|ini|sk|mcmeta|xml|csv|secret|json5|lang)$/i;
const ago=(t:number)=>{if(!t)return '';const s=Math.max(1,Math.round((Date.now()-t)/1000));return s<60?s+'s ago':s<3600?Math.round(s/60)+'m ago':s<86400?Math.round(s/3600)+'h ago':Math.round(s/86400)+'d ago'};
const FolderIc=<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>;
const FileIc=<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/></svg>;
export default function Files({params}:{params:{id:string}}){
 const id=params.id;const [path,setPath]=useState('');const [items,setItems]=useState<any[]>([]);const [sel,setSel]=useState<string[]>([]);const [err,setErr]=useState('');const [edit,setEdit]=useState<any>(null);const [busy,setBusy]=useState(false);const [menu,setMenu]=useState('');const up=useRef<HTMLInputElement>(null);
 async function load(p?:string){try{const d=await sx(id,{op:'fs.list',path:p===undefined?path:p});setItems(d.items);setErr('');setSel([])}catch(e:any){setErr(e.message);setItems([])}}
 useEffect(()=>{load(path)},[path]);
 useEffect(()=>{const c=()=>setMenu('');window.addEventListener('click',c);return()=>window.removeEventListener('click',c)},[]);
 const join=(n:string)=>(path?path+'/':'')+n;const crumbs=path?path.split('/'):[];
 async function run(fn:()=>Promise<any>){setBusy(true);try{await fn();setErr('')}catch(e:any){setErr(e.message)}setBusy(false);load()}
 async function open(it:any){if(it.dir){setPath(join(it.name));return}if(it.size>2*1048576||(!TEXT.test(it.name)&&it.size>262144)){setErr('This file is too large to edit here. Use download instead.');return}
  try{const d=await sx(id,{op:'fs.read',path:join(it.name)});setEdit({name:it.name,path:join(it.name),text:d.text})}catch(e:any){setErr(e.message)}}
 const save=()=>run(async()=>{await sx(id,{op:'fs.write',path:edit.path,text:edit.text});setEdit(null)});
 const del=(it:any)=>{if(confirm('Delete '+it.name+(it.dir?' and everything inside it':'')+'?'))run(()=>sx(id,{op:'fs.rm',path:join(it.name)}))};
 const delSel=()=>{if(confirm('Delete '+sel.length+' selected item'+(sel.length===1?'':'s')+'?'))run(async()=>{for(const n of sel)await sx(id,{op:'fs.rm',path:join(n)})})};
 const ren=(it:any)=>{const n=prompt('New name',it.name);if(n&&n!==it.name)run(()=>sx(id,{op:'fs.mv',path:join(it.name),to:join(n)}))};
 const mkdir=()=>{const n=prompt('Directory name');if(n)run(()=>sx(id,{op:'fs.mkdir',path:join(n)}))};
 const nf=()=>{const n=prompt('File name (e.g. notes.txt)');if(n)run(async()=>{await sx(id,{op:'fs.write',path:join(n),text:''});setEdit({name:n,path:join(n),text:''})})};
 async function download(it:any){try{const d=await sx(id,{op:'fs.get',path:join(it.name)});const bin=atob(d.b64);const arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);const url=URL.createObjectURL(new Blob([arr]));const a=document.createElement('a');a.href=url;a.download=it.name;a.click();URL.revokeObjectURL(url)}catch(e:any){setErr(e.message)}}
 async function upload(files:FileList|null){if(!files)return;setBusy(true);try{for(const f of Array.from(files)){if(f.size>50*1048576)throw new Error(f.name+' is larger than 50 MB');const b64:string=await new Promise(res=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.readAsDataURL(f)});await sx(id,{op:'fs.put',path:join(f.name),b64})}setErr('')}catch(e:any){setErr(e.message)}setBusy(false);load();if(up.current)up.current.value=''}
 const all=items.length>0&&sel.length===items.length;
 return <Shell active="overview" crumb="Files"><ServerHead id={id} active="files"/>
  <div className="pf"><div className="pf-top"><div className="pf-crumbs"><a onClick={()=>setPath('')}>/ <b>home</b> / <b>container</b> /</a>{crumbs.map((c,i)=><a key={i} onClick={()=>setPath(crumbs.slice(0,i+1).join('/'))}><b>{c}</b> /</a>)}</div>
   <div className="pf-act">{sel.length>0&&<button className="pfb red" onClick={delSel}>Delete ({sel.length})</button>}<button className="pfb" onClick={mkdir}>Create Directory</button><button className="pfb" disabled={busy} onClick={()=>up.current&&up.current.click()}>Upload</button><button className="pfb blue" onClick={nf}>New File</button><input ref={up} type="file" multiple hidden onChange={e=>upload(e.target.files)}/></div></div>
   {err&&<div className="pf-err">{err}</div>}
   <div className="pf-list">{path&&<div className="pf-row" onClick={()=>setPath(crumbs.slice(0,-1).join('/'))}><span className="cb dis"/><span className="ic">{FolderIc}</span><span className="nm">..</span></div>}
    {items.length>0&&<div className="pf-row head"><span className={'cb '+(all?'on':'')} onClick={()=>setSel(all?[]:items.map(i=>i.name))}/><span className="ic"/><span className="nm dimh">Select all</span><span className="sz"/><span className="dt"/><span className="mn"/></div>}
    {items.map(it=><div className={'pf-row '+(sel.includes(it.name)?'sel':'')} key={it.name}><span className={'cb '+(sel.includes(it.name)?'on':'')} onClick={()=>setSel(sel.includes(it.name)?sel.filter(x=>x!==it.name):sel.concat(it.name))}/><span className="ic">{it.dir?FolderIc:FileIc}</span><span className="nm" onClick={()=>open(it)}>{it.name}</span><span className="sz">{it.dir?'':fmt(it.size)}</span><span className="dt">{ago(it.mtime)}</span>
     <span className="mn"><a onClick={e=>{e.stopPropagation();setMenu(menu===it.name?'':it.name)}}><svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg></a>{menu===it.name&&<div className="pf-menu" onClick={e=>e.stopPropagation()}><a onClick={()=>{setMenu('');ren(it)}}>Rename</a>{!it.dir&&<a onClick={()=>{setMenu('');download(it)}}>Download</a>}<a className="dl" onClick={()=>{setMenu('');del(it)}}>Delete</a></div>}</span></div>)}
    {items.length===0&&!err&&<div className="pf-empty">This directory seems to be empty. Start the server once to generate its files.</div>}</div></div>
  {edit&&<div className="modal-bg"><div className="modal ed"><div className="ed-h"><b>/home/container/{edit.path}</b><button className="pv-btn sm" onClick={()=>setEdit(null)}>✕</button></div><textarea spellCheck={false} value={edit.text} onChange={e=>setEdit({...edit,text:e.target.value})}/><div className="ed-f"><span className="mu">Restart the server after editing config files.</span><button className="pv-btn cta" disabled={busy} onClick={save}>Save content</button></div></div></div>}
 </Shell>}
