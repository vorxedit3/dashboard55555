"use client";
import {useEffect} from 'react';import {usePathname} from 'next/navigation';
export default function Fx(){const path=usePathname();useEffect(()=>{
 const root=document.documentElement;
 const mv=(e:MouseEvent)=>{root.style.setProperty('--cx',e.clientX+'px');root.style.setProperty('--cy',e.clientY+'px');
  document.querySelectorAll<HTMLElement>('.g,.gl,.panel,.kpi,.srv,.sp,.cpanel,.acard,.nodecard,.chc').forEach(el=>{const r=el.getBoundingClientRect();if(e.clientY<r.top-300||e.clientY>r.bottom+300)return;el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')})};
 window.addEventListener('mousemove',mv);
 const rp=(e:MouseEvent)=>{const t=(e.target as HTMLElement).closest<HTMLElement>('.pv-btn,.pb,.pfb,.cx-go,.cx-opt,.runb');if(!t)return;const r=t.getBoundingClientRect();const d=Math.max(r.width,r.height)*2;const o=document.createElement('span');o.className='ripple';o.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';if(getComputedStyle(t).position==='static')t.style.position='relative';t.style.overflow='hidden';t.appendChild(o);setTimeout(()=>o.remove(),700)};
 document.addEventListener('click',rp);
 const par=(e:MouseEvent)=>{root.style.setProperty('--px',((e.clientX/innerWidth-.5)*2).toFixed(3));root.style.setProperty('--py',((e.clientY/innerHeight-.5)*2).toFixed(3))};window.addEventListener('mousemove',par);
 const land=!!document.querySelector('.Lhero');const cleanups:(()=>void)[]=[];
 if(land){
  const bar=document.createElement('div');bar.className='Lprog';document.body.appendChild(bar);
  const sc=()=>{const h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?scrollY/h:0)+')';document.querySelector('.Lnav')?.classList.toggle('sc',scrollY>12);root.style.setProperty('--sy',String(scrollY))};
  sc();window.addEventListener('scroll',sc,{passive:true});cleanups.push(()=>{window.removeEventListener('scroll',sc);bar.remove()});
  const els=Array.from(document.querySelectorAll<HTMLElement>('.Lsec h2,.Lkick,.Lnum>div,.Lbento>.g,.Lstep,.Lplan,.Lfaq>details,.Lcta2,.Lstage'));
  els.forEach((el,i)=>{el.classList.add('rv0');el.style.transitionDelay=((i%4)*90)+'ms'});
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const el=en.target as HTMLElement;el.classList.add('rv1');io.unobserve(el);
   if(el.matches('.Lnum>div')){const b=el.querySelector('b');if(b){const m=(b.textContent||'').match(/^(\d+)(.*)$/);if(m){const n=+m[1];const t0=performance.now();const step=(t:number)=>{const k=Math.min(1,(t-t0)/1200);const v=Math.round(n*(1-Math.pow(1-k,3)));b.textContent=v+m[2];if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}}}}),{threshold:.15});
  els.forEach(el=>io.observe(el));cleanups.push(()=>io.disconnect());
  document.querySelectorAll<HTMLElement>('.Lplan,.Lbento>.g,.Lstep').forEach(el=>{
   const m=(e:MouseEvent)=>{const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--rx',(-y*7)+'deg');el.style.setProperty('--ry',(x*9)+'deg')};
   const l=()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')};el.classList.add('tilt');el.addEventListener('mousemove',m);el.addEventListener('mouseleave',l)});
 }
 return()=>{window.removeEventListener('mousemove',mv);window.removeEventListener('mousemove',par);document.removeEventListener('click',rp);cleanups.forEach(f=>f())}},[path]);return null}
