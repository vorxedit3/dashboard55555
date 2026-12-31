"use client";
import {useEffect,useState} from 'react';
export default function Brand({cls='Lbrand',style}:{cls?:string;style?:any}){
 const [c,setC]=useState<any>(null);
 useEffect(()=>{try{const x=localStorage.getItem('bn_brand');if(x)setC(JSON.parse(x))}catch{}fetch('/api/config').then(r=>r.json()).then(d=>{const b={name:d.siteName,logo:d.siteLogo};setC(b);try{localStorage.setItem('bn_brand',JSON.stringify(b))}catch{}}).catch(()=>{})},[]);
 const name=((c&&c.name)||'BlazeNodes').replace(/\s+hosting$/i,'');
 return <a href="/" className={cls} style={style}><img src={(c&&c.logo)||'/logo.svg'} alt=""/><span>{name}</span></a>}
