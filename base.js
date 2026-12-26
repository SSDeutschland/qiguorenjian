'use strict';
// Small scripts are also usable from an extracted file:// folder. No fetch, CDN or account required.
const data=new Map(), transit=new Map();
window.folio=(key,value)=>data.set(key,value);
function load(name){
 if(!/^[a-z0-9/-]+$/.test(name))return Promise.reject(Error('无效篇号'));
 if(data.has(name))return Promise.resolve(data.get(name));
 if(transit.has(name))return transit.get(name);
 const task=new Promise((resolve,reject)=>{
  const s=document.createElement('script');
  s.src='folio/'+name+'.js';
  s.async=true;
  s.onload=s.onerror=()=>{
   transit.delete(name);
   s.remove();
   if(data.has(name))resolve(data.get(name));
   else reject(Error('未能载入这一册，请检查网络或解压是否完整。'));
  };
  document.head.append(s);
 });
 transit.set(name,task);return task;
}
const $=(selector,node=document)=>node.querySelector(selector);
const $$=(selector,node=document)=>Array.from(node.querySelectorAll(selector));
const app=$('#app'), paper=$('#paper'), header=$('#header'), bottom=$('#bottom');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('zh-Hans');
const idx=n=>String(n).padStart(2,'0');
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const norm=s=>String(s||'').normalize('NFKC').toLocaleLowerCase().replace(/[\s·「」《》、，。]/g,'');
const safeHTML=s=>esc(s).replace(/\n/g,'<br>');
const ids=items=>[...new Set(items.filter(Boolean))];
function external(u,label){
 if(!/^https?:\/\/[^/]/.test(u))return esc(label);
 return `<a class="out" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="${esc(u)}">${esc(label)}${icon('out',14)}</a>`;
}
function pathOf(key){return 'art/'+key.slice(0,2)+'/'+key+'.webp'}
function imageTag(key,alt='',cls='',fast=false){
 if(!key)return '';
 return `<img src="${pathOf(key)}" alt="${esc(alt)}" class="${cls}" draggable="false" loading="${fast?'eager':'lazy'}" decoding="async"${fast?' fetchpriority="high"':''}>`
}
const glyphs={
 shelf:'M4 3v18M8 3v18M12 6v15M15 4l5-1 3 16-5 1z',home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 book:'M12 6C9 4 6 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 rows:'M7 6h14M7 12h14M7 18h14M3 6h.5M3 12h.5M3 18h.5',
 pin:'M12 21S4.5 13.7 4.5 9A7.5 7.5 0 0 1 19.5 9c0 4.7-7.5 12-7.5 12ZM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 map:'M3 5 9 3l6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 pair:'M3 6h7v14H3zM14 3h7v14h-7zM6 3h4m4 17h4',
 search:'M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM15.5 15.5 21 21',
 mark:'M6 4q0-1.5 1.5-1.5h9Q18 2.5 18 4v17l-6-4-6 4Z',
 add:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M19 5 5 19',
 next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
 arrow:'M3 12h18m-7-6 7 6-7 6',back:'M21 12H3m7-6-7 6 7 6',
 out:'M12 4H4v16h16V12M9 15 20 4M13 4h7v7',check:'m4 12 5 5L20 6',
 art:'M3 3h18v18H3zM3 17l5-5 3 3 4-5 6 7M10.5 8A1.5 1.5 0 1 1 7.5 8a1.5 1.5 0 0 1 3 0Z',
 swap:'M3 8h17l-5-5M21 16H4l5 5',
 links:'M9 15l6-6M8 10l-2 2a4.2 4.2 0 1 0 6 6l2-2M10 8l2-2a4.2 4.2 0 0 1 6 6l-2 2',
 font:'M2 18 7 6l5 12m-8-4h6m3 4L17 8l4 10m-6-3h4',
 fit:'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v6M12 7.5v.2',
 reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
 note:'M5 3h11l3 3v15H5zM8 9h8M8 13h8M8 17h5',
 more:'M5 12h.1M12 12h.1M19 12h.1',top:'M4 4h16M12 20V8M6 14l6-6 6 6',
 place:'M12 2v4M2 12h4M12 22v-4M22 12h-4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 9v6m-3-3h6',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l4 2',
 copy:'M9 8h11v13H9zM5 16H3V3h12v2'
};
function icon(name,n=21,fill=false){
 return `<svg aria-hidden="true" class="icon i-${name}" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${name==='more'?3.3:1.75}" fill="${fill?'currentColor':'none'}" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`;
}
const glint=`<svg class="glint" width="14" height="17" viewBox="-8 -10 16 20" fill="currentColor" aria-hidden="true"><path d="M0-10 Q1-1 8 0 Q1 1 0 10 Q-1 1-8 0 Q-1-1 0-10"/></svg>`;
function ib(what,kind,label,extra='',filled=false){
 return `<button type="button" class="ib" data-do="${what}" title="${esc(label)}" aria-label="${esc(label)}" ${extra}>${icon(kind,21,filled)}</button>`
}
function queryURL(page,params={}){
 const q=new URLSearchParams();for(const [k,v]of Object.entries(params))if(v)q.set(k,v);
 return '#'+page+(q.size?'?'+q:'');
}
const vols={b:'本纪',s:'世家',z:'列传',x:'小传',h:'通史',g:'地区志'};
const names=['蒙德','璃月','稻妻','须弥','枫丹','纳塔','挪德卡莱','至冬'];
const categories=[...names,'坎瑞亚','高天与古国','四方与异境'];
const regions=['mond','liyue','inazuma','sumeru','fontaine','natlan','nod','snezhnaya'];
const bkOf=id=>id.split('-')[0];
const owner=id=>id.startsWith('x')?id.split('-p')[0]:bkOf(id);
const isText=id=>/^[bszxhg]\d+[a-z]*(?:-\d+(?:-p\d+)?)?$/.test(id);
const pages=new Map(),handlers={},afterRender={};
const rows=new Map(),counts={},ordered={b:[],s:[],z:[],x:[],h:[],g:[]};
const keysByBook=new Map();
let core,route,epoch=0,pageModel=null,everOpened=false,profile,shortReady=false;
const defaultProfile=()=>({size:20,face:'song',leading:'normal',paper:'ivory',marks:[],recents:[]});
let localOK=true;
try{profile={...defaultProfile(),...JSON.parse(localStorage.getItem('qiguo-edition-73')||'{}')}}
catch{profile=defaultProfile();localOK=false}
function keep(){
 try{localStorage.setItem('qiguo-edition-73',JSON.stringify(profile));localOK=true}
 catch{localOK=false}
}
// Former headings remain searchable, including the complete title of a joint biography.
function register(raw,guest=false){
 for(let [id,title,area,region,thumb,topic,alias,familiar='']of raw){
  const v=id[0],no=guest?2:ordered[v].length+1;
  if(familiar)alias+=' '+familiar+title.slice(-2);
  const r={id,title,area,region,thumb,topic,alias,v,no,familiar};
  r.key=norm([title,alias,topic,area,region,vols[v],id].join(' '));
  rows.set(id,r);
  if(!guest){
   ordered[v].push(id);
   if(!keysByBook.has(bkOf(id)))keysByBook.set(bkOf(id),id);
  }
 }
}
function row(id){return rows.get(owner(id))}
async function withShorts(){
 if(shortReady)return;
 const a=await load('shorts');
 if(!shortReady){register(a);shortReady=true}
}
async function ensure(ids){
 if(ids.some(k=>k?.startsWith('x')&&!rows.has(owner(k))))await withShorts()
}
function hasRegion(r,region){
 if(!region)return true;
 if(region===r.region)return true;
 if(r.id==='g04b'&&region==='四方与异境')return true;
 if(region==='高天与古国')return /高天|古国|提瓦特|天外/.test(r.area);
 if(region==='四方与异境')return /别境|异境|四方|群岛|境外/.test(r.area);
 if(region==='坎瑞亚')return r.area.includes('坎瑞亚')||r.id==='g32';
 return r.area.split(/[／/、·， ]+/).some(x=>x===region);
}
async function articleFor(id){
 const book=await load('read/'+bkOf(id));
 return book[owner(id)]
}
function paragraph(article,pid){
 const [sec,n]=pid.split('-p');
 return article?.parts.find(p=>p[0]===sec)?.[2][Number(n||1)-1]||'';
}
function heading(article,id){return article?.parts.find(p=>p[0]===id.split('-p')[0])?.[1]||'篇首'}
function shortTitle(r){return r.title+(r.v==='x'&&!r.title.endsWith('小传')?'小传':'')}
function lineTitle(t){return `<h2 class="ornate">${esc(t)}<i>${glint}</i></h2>`}
function flash(t){
 const msg=$('#msg');msg.textContent=t;msg.classList.add('on');
 clearTimeout(flash.timer);flash.timer=setTimeout(()=>msg.classList.remove('on'),2200);
}
function compact(r,detail='',target=r.id,aside='',cls=''){
 return `<a class="compact ${cls}" href="#${esc(target)}">${imageTag(r.thumb)}<span><strong>${esc(r.title)}</strong><small>${esc(detail||[vols[r.v],r.region].filter(Boolean).join(' · '))}</small></span>${aside||icon('next',17)}</a>`;
}
function empty(t,s='',action=''){return `<div class="empty">${glint}<h2>${esc(t)}</h2>${s?'<p>'+esc(s)+'</p>':''}${action}</div>`}
function foot(){
 return `<footer class="wrap basefoot"><a class="signature" href="#front"><img width="26" height="26" src="mark.svg" alt="">七国人间</a><span>提瓦特纪传与史志 · 7.3</span><button data-do="about">编读说明</button><button data-do="top">回到顶部</button></footer>`
}
