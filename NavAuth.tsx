"use client";
import {useEffect,useState} from 'react';
export default function NavAuth(){
 const [me,setMe]=useState<any>(undefined);
 useEffect(()=>{fetch('/api/auth/me').then(async r=>setMe(r.ok?await r.json():null)).catch(()=>setMe(null))},[]);
 async function out(){await fetch('/api/auth/logout',{method:'POST'});location.href='/'}
 if(me===undefined)return <div className="Lnav-r" style={{minWidth:180}}/>;
 if(me)return <div className="Lnav-r"><a className="pv-btn cta" href={me.isAdmin?'/admin':'/dashboard'}>Go to dashboard →</a><a className="pv-btn" onClick={out} style={{cursor:'pointer'}}>Log out</a></div>;
 return <div className="Lnav-r"><a className="pv-btn" href="/login">Log in</a><a className="pv-btn cta" href="/register">Get started</a></div>}
