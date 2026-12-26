'use strict';
const palette={
 蒙德:['#195858','#e9f0e6','#567f73'],璃月:['#65511c','#f5ecd5','#937043'],稻妻:['#4c4267','#eee9f3','#766599'],须弥:['#1f5944','#ecf1e3','#738a57'],
 沙海:['#744322','#f6eddc','#ae7136'],枫丹:['#184a68','#e7eff4','#517999'],白淞:['#36556a','#eff1ee','#698491'],
 纳塔:['#783e31','#f5e8d8','#ab6646'],挪德卡莱:['#25455d','#e9ecf4','#6b80a1'],至冬:['#244968','#e7eef1','#638496'],
 高天:['#374458','#eceef0','#818699'],坎瑞亚:['#3e435d','#e8e9f1','#727389'],烬红:['#753729','#f6eee6','#985653']
};
const lastPid=id=>profile.recents.find(v=>v.id===id)?.pid;
const marked=pid=>profile.marks.some(x=>x.pid===pid);
const titleOf=(a,id)=>a.parts.find(p=>p[0]===id)?.[1]||'篇首';
function readerNav(search,marks){
 const {r,article}=pageModel;
 const ret=history.state?.back||'';
 const homeMap=ret.startsWith('#map')?'舆图':ret.startsWith('#front')?'卷首':ret.startsWith('#shelf')?'书签':ret.startsWith('#search')?'检索':ret.startsWith('#pairs')?'对读':ret.startsWith('#catalog')?'图录':ret?'返回':'图录';
 return `<div class="headrow bookhead"><div class="read-left">
 <button class="go-back" data-do="back" data-fallback="#catalog?vol=${r.v}" aria-label="返回${homeMap==='返回'?'':homeMap}">${icon('prev',20)}<span>${homeMap}</span></button><a href="#front" title="回到卷首" aria-label="回到卷首"><img width="31" height="29" src="mark.svg" alt=""></a></div>
 <button data-do="contents" class="running" title="篇内目录"><strong>${esc(r.title)}</strong><small></small>${icon('down',16)}</button>
 <div class="tools">${search}${marks}${ib('settings','font','阅读设置')}${ib('mark','mark','在此处放书签','data-mark="now"')}</div></div>
 <div class="reading-line" aria-hidden="true"><i></i></div>`;
}
function readerBottom(){
 const {r,article}=pageModel;
 return [['contents','rows','目录'],['locations','map','舆图'],['related','pair','互见'],['citation','note','出处'],['settings','font','排版']].map(([id,ic,t])=>`<button data-do="${id}">${icon(ic)}${t}</button>`).join('');
}
function artPanel(article,r,current=0){
 const arts=Object.keys(article.images);
 const key=arts[current]||article.art;
 const img=article.images[key],name=img.t;
 const framed='bsz'.includes(r.v)||r.v==='x'&&img.size[0]/img.size[1]<.81;
 const kind=key.startsWith('tcg/')?r.id==='z12'?'jeht':'furina':r.region==='枫丹'||article.tint==='白淞'?'melus':article.tint==='沙海'?'jeht':'furina';
 const visual=framed?portrait(kind,{p:pathOf(img.file)},r.region):imageTag(img.file,'','openpic',true);
 const flip=article.flip?`<button class="switch-face" data-do="flip">${icon('swap',17)} ${esc(article.flip[current?1:0])}</button>`:'';
 const pointer=(current?article.pins?.[key]||img.anchor:article.anchor);
 const action=pointer?`<a class="inklink" href="#${esc(pointer)}">读这一段 ${icon('next',15)}</a>`:'';
 return `<button class="front-art ${framed?'tallplate':img.size[0]>img.size[1]?'flatplate':'portraitplate'}" data-do="view" data-num="${current}" title="放大插图" aria-label="查看${esc(name)}及配图来源">${visual}<i>${icon('fit',16)}</i></button>
 <div class="caption-line"><span>${esc(img.kind)}</span><button data-do="view" data-num="${current}">${esc(name)}</button></div>
 <div class="art-actions">${flip}${action}<button class="inklink" data-do="gallery">${icon('art',16)} ${arts.length} 图</button></div>`;
}
function leftSide(a,r){
 return `<aside class="platerail"><div class="inside">
  <div id="front-art">${artPanel(a,r)}</div>
  <div class="rail-nav">
  <button data-do="contents">${icon('rows',18)}目录</button>
  <button data-do="locations">${icon('map',18)}舆图</button>
  <button data-do="related">${icon('pair',18)}互见</button>
  <button data-do="citation">${icon('note',18)}出处</button>
  </div>
 </div></aside>`
}
function withGloss(s,notes,pid){
 if(!notes?.length)return esc(s);
 const spans=notes.map(([word,ids],i)=>[s.indexOf(word),word,i]).sort((a,b)=>a[0]-b[0]);
 let pos=0,html='';
 for(const [start,word,i]of spans){
  if(start<pos)continue;
  html+=esc(s.slice(pos,start))+`<button data-do="gloss" class="gloss" data-id="${pid}" data-num="${i}" aria-haspopup="dialog" title="随文读 · ${esc(word)}">${esc(word)}</button>`;
  pos=start+word.length;
 }
 return html+esc(s.slice(pos));
}
function insertArt(a,pid){
 const insert=a.insets?.[pid],artifact=a.objects?.[pid];
 const key=insert?.[0]||artifact;
 if(!key)return '';
 const image=a.images[key],title=insert?.[1]||image.t,detail=insert?.[2];
 const n=Object.keys(a.images).indexOf(key);
 const landscape=image.size[0]/image.size[1]>1.54&&!!insert;
 return `<figure class="inset ${landscape?'wide-inset':'side-inset'}">
 <button data-do="view" data-num="${n}" class="inset-pic" style="--ratio:${image.size[0]}/${image.size[1]}" aria-label="放大${esc(title)}">${imageTag(landscape?image.file:image.thumb||image.file)}</button>
 <figcaption><div><strong>${esc(title)}</strong><small>${esc(image.kind)}</small></div>${isText(detail||'')?`<a class="textlink" href="#${detail}">读此传 ${icon('next',15)}</a>`:`<button class="textlink" data-do="view" data-num="${n}">看图 ${icon('fit',14)}</button>`}</figcaption></figure>`;
}
function makeText(a,r){
 const short=r.v==='x';
 return a.parts.map(([id,title,lines],i)=>{
  const head=(title&&!short&&title!==r.title)?`<h2>${title==='论曰'?glint:`<span>${idx(i+(a.parts[0][1]?1:0))}</span>`}${esc(title)}</h2>`:'';
  return `<section class="part${title==='论曰'?' critique':''}" id="${short?'entry-':''}${id}">${head}${lines.map((s,j)=>{
   const pid=id+'-p'+(j+1),mark=marked(pid);
   return `<div class="paragraph" id="${pid}"><p>${withGloss(s,a.gloss?.[pid],pid)}</p>
   <button class="margin${mark?' saved':''}" data-id="${pid}" data-do="segment" title="书签与本段出处" aria-label="第${j+1}段的书签与出处">${icon('mark',16,mark)}</button></div>${insertArt(a,pid)}`
  }).join('')}</section>`
 }).join('');
}
function pieceNav(r){
 const keys=ordered[r.v],pos=keys.indexOf(r.id);
 return `<nav class="neighbors" aria-label="同卷篇目">${[[-1,'prev','上一篇'],[1,'next','下一篇']].map(([d,i,t])=>{
   const a=row(keys[pos+d]||'');
   return a?`<a href="#${a.id}"><small>${t}</small><strong>${esc(a.title)}</strong>${icon(i,18)}</a>`:
     `<a href="#catalog?vol=${r.v}"><small>${d<0?'已至卷首':'已至卷末'}</small><strong>${vols[r.v]}图录</strong>${icon('grid',18)}</a>`
 }).join('')}</nav>`;
}
function readerEnd(article,r){
 const have=core.pairs[r.id];
 const study=core.studies.includes(r.id);
 const extra=article.edges?.length||0;
 return `<div class="end">
 <div class="end-rule">${glint}</div>
 ${have?`<button class="pairline" data-do="pair" data-key="${r.id}"><span>${icon('pair',18)} 隔卷对读</span><strong>${esc(have)}</strong></button>`:''}
 <div class="end-actions">
 ${extra?`<button data-do="related">${icon('links',18)} 互见 ${extra} 处</button>`:''}
 ${study?`<a href="#study/${r.id}">${icon('art',18)} 画中人</a>`:''}
 <button data-do="locations">${icon('map',18)} 篇中地点</button>
 <button data-do="allCites">${icon('note',17)} 全篇出处</button>
 <button data-do="top">篇首</button></div>
 ${pieceNav(r)}</div>`;
}
pages.set('read',async(p,slug)=>{
 if(slug.startsWith('x'))await withShorts();
 if(!row(slug)&&keysByBook.has(slug))slug=keysByBook.get(slug);
 const r=row(slug);if(!r)return;
 const article=await articleFor(r.id);if(!article)return;
 const title=r.title;
 const [accent,mount,foil]=palette[article.tint]||palette[r.region]||palette.蒙德;
 const deck=r.v==='x'?article.group:[r.familiar,r.topic||r.area].filter((s,i)=>s&&(i||!r.topic?.includes(s))).join(' · ');
 const chapterRegion='bszx'.includes(r.v)&&r.area.length<=20?r.area:r.region;
 const top=`<header class="read-title"><div class="breadcrumb">
 <a href="#catalog?vol=${r.v}">${vols[r.v]}</a><i></i><button data-do="contents">第 ${fmt(r.no)} 篇</button><i></i>
 <button data-do="locations">${icon('pin',15)}${esc(chapterRegion)}</button></div>
 <h1>${esc(title)}${article.stamp&&article.stamp.length<=5?`<span class="seal">${esc(article.stamp)}</span>`:''}</h1>
 ${deck&&deck!==title&&deck!==r.region?`<p>${esc(deck)}</p>`:''}</header>`;
 const markup=`<article class="reading-page" style="--accent:${accent};--mount:${mount};--tone:${foil}">
   ${top}${leftSide(article,r)}
   <div class="column"><div class="prose" id="text">${makeText(article,r)}</div>${readerEnd(article,r)}</div>
 </article>${foot()}`;
 return {markup,title,model:{article,r,current:0,pid:'',slug}}
});
function setLayout(){
 const root=$('.reading-page');if(!root)return;
 root.style.setProperty('--size',Math.max(16,Math.min(30,+profile.size||20))+'px');
 root.style.setProperty('--font',profile.face==='sans'?'var(--sans)':'var(--song)');
 root.style.setProperty('--lead',({compact:1.68,normal:1.94,airy:2.23})[profile.leading]||1.94);
 document.body.dataset.paper=profile.paper;
}
function locator(){
 const list=pageModel?.lines;
 if(!list?.length)return null;
 const y=header.getBoundingClientRect().bottom+48;
 let lo=0,hi=list.length-1;
 while(lo<hi){
  const mid=Math.floor((hi+lo)/2);
  if(list[mid].getBoundingClientRect().bottom<y)lo=mid+1;else hi=mid;
 }
 return list[lo]
}
function track(){
 const m=pageModel,near=locator();if(!near||!m?.article)return;
 const id=near.id;m.pid=id;
 const total=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 const pct=Math.max(0,Math.min(100,scrollY/total*100));
 $('.reading-line i').style.width=pct.toFixed(1)+'%';
 const where=$('.running small');
 const section=heading(m.article,id);
 where.textContent=section===m.r.title?'':section;
 const el=$('[data-mark=now]');
 const yes=marked(id),name=yes?'移除此处书签':'在此处放书签';
 el.setAttribute('title',name);el.setAttribute('aria-label',name);el.setAttribute('aria-pressed',String(yes));
 el.classList.toggle('marked',yes);el.querySelector('svg').setAttribute('fill',yes?'currentColor':'none');
}
function rememberReading(){
 const m=pageModel,el=locator();if(!m?.r||!el)return;
 const isTop=scrollY<=16;
 const pid=isTop?m.r.id:el.id;
 const section=isTop?'篇首':heading(m.article,el.id);
 const y=el.getBoundingClientRect().top;
 const entry={id:m.r.id,title:m.r.title,section,pid,time:Date.now(),percent:Math.round(Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))};
 profile.recents=[entry,...profile.recents.filter(r=>r.id!==entry.id)].slice(0,32);
 keep();
 return {focusPid:pid,offset:y,wide:innerWidth}
}
function jumpInText(slug,flair=false){
 const el=slug===pageModel.r.id?null:document.getElementById(slug);
 if(!el?.matches('.part,.paragraph')){
  window.scrollTo({top:0,behavior:'instant'});
  if(slug.includes('-p'))flash('没有这一段，已回到篇首');
 }else{
  el.scrollIntoView({block:'start',behavior:'instant'});
  if(flair&&!reduced()){
   const place=el.matches('.part')?$('.paragraph',el):el;
   place?.animate([{backgroundColor:'#e2bb6f70'},{backgroundColor:'#e2bb6f42',offset:.6},{backgroundColor:'transparent'}],{duration:2600})
  }
 }
 track();
}
function restoreReader(prev,slug){
 if(prev?.focusPid&&prev.focusPid!==pageModel.r.id&&document.getElementById(prev.focusPid)){
  const el=document.getElementById(prev.focusPid);
  const y=prev.wide===innerWidth?prev.offset:header.offsetHeight+23;
  window.scrollBy({top:el.getBoundingClientRect().top-y,behavior:'instant'});
 }else if(typeof prev?.y==='number')window.scrollTo({top:prev.y,behavior:'instant'});
 else jumpInText(slug,true);
 track();rememberReading();
}
afterRender.read=(prev,opts)=>{
 if(!pageModel?.article)return;
 setLayout();pageModel.lines=$$('.paragraph',app);
 restoreReader(opts?.fromMap||prev,pageModel.slug);
};
handlers.contents=()=>{
 const {r,article,pid}=pageModel;
 const links=r.v==='x'?ordered.x.filter(k=>bkOf(k)===bkOf(r.id)).map((k,i)=>[k,row(k).title,i+1]):article.parts.map(([sec,name],i)=>[sec,name||'篇首',i+1]);
 const body=links.map(([id,t,n])=>`<a href="#${id}" ${id===pid.split('-p')[0]?'aria-current="location"':''}><small>${idx(n)}</small><span>${esc(t)}</span>${icon('next',15)}</a>`).join('');
 sheet(r.v==='x'?article.group:r.title,`<div class="booklinks"><a href="#catalog?vol=${r.v}">${icon('grid',18)}${vols[r.v]}图录</a><a href="#shelf">${icon('mark',18)}书签</a><a href="#front">${icon('home',18)}卷首</a></div><nav class="toc" aria-label="篇内目录">${body}</nav>`);
 const active=$('.toc [aria-current]',paper);
 if(active&&active.getBoundingClientRect().bottom>paper.getBoundingClientRect().bottom)active.scrollIntoView({block:'center'});
};
function settingRow(title,key,options){
 return `<div class="prefrow"><strong>${title}</strong><div class="seg">${options.map(([v,t])=>`<button data-do="setOption" data-key="${key}" data-val="${v}" aria-pressed="${profile[key]===v}" class="${profile[key]===v?'on':''}">${t}</button>`).join('')}</div></div>`;
}
function prefs(){
 return `<div class="prefs">
 <div class="prefrow"><strong>字号</strong><div class="flex">${ib('smaller','minus','缩小字号',profile.size<=16?'disabled':'')}<span>${profile.size}</span>${ib('larger','add','放大字号',profile.size>=30?'disabled':'')}</div></div>
 ${settingRow('字体','face',[['song','宋体'],['sans','黑体']])}
 ${settingRow('行距','leading',[['compact','紧凑'],['normal','适中'],['airy','舒展']])}
 ${settingRow('纸色','paper',[['ivory','象牙'],['white','素白'],['tea','淡茶']])}
 <button data-do="defaults" class="textlink">${icon('reset',16)} 恢复默认排版</button></div>`;
}
handlers.settings=()=>{
 const el=locator();pageModel.prefFocus={focusPid:el.id,wide:innerWidth,offset:el.getBoundingClientRect().top,y:scrollY};
 sheet('阅读设置',prefs(),false,'typography');
};
function changePref(options){
 const el=locator();const top=el?.getBoundingClientRect().top;
 Object.assign(profile,options);keep();setLayout();
 if(el)window.scrollBy({top:el.getBoundingClientRect().top-top,behavior:'instant'});
 const focus=document.activeElement?.dataset;
 $('.sheetbody',paper).innerHTML=prefs();stack.at(-1).content=prefs();
 if(focus?.do){
  const match=$$('button',paper).find(el=>el.dataset.do===focus.do&&el.dataset.val===focus.val);
  match?.focus({preventScroll:true});
 }
 track();
}
handlers.setOption=e=>changePref({[e.dataset.key]:e.dataset.val});
handlers.smaller=()=>changePref({size:Math.max(profile.size-1,16)});
handlers.larger=()=>changePref({size:Math.min(profile.size+1,30)});
handlers.defaults=()=>changePref({size:20,leading:'normal',paper:'ivory',face:'song'});
function toggleMark(pid){
 const r=pageModel.r;
 if(marked(pid))profile.marks=profile.marks.filter(m=>m.pid!==pid);
 else profile.marks.unshift({pid,id:r.id,s:paragraph(pageModel.article,pid).slice(0,112),title:r.title,section:heading(pageModel.article,pid),time:Date.now()});
 keep();
 const btn=document.getElementById(pid)?.querySelector('.margin');
 if(btn){btn.classList.toggle('saved',marked(pid));btn.innerHTML=icon('mark',16,marked(pid))}
 track();
 if(paper.open)hidePaper();
 flash(localOK?(marked(pid)?'已保存这段书签':'已移除书签'):'浏览器限制存储，书签只在本次阅读中有效');
}
handlers.mark=e=>toggleMark(e.dataset.id||locator().id);
handlers.segment=e=>{
 const pid=e.dataset.id;
 sheet('本段',`<p class="sample">${esc(paragraph(pageModel.article,pid))}</p><div class="segment-actions">
 <button data-do="mark" data-id="${pid}">${icon('mark',19,marked(pid))}${marked(pid)?'移除书签':'添加书签'}</button>
 <button data-do="citation" data-id="${pid}">${icon('note',19)}本段出处</button>
 <a href="#${pid}">${icon('links',19)}定位本段</a></div>`)
};
handlers.gloss=async e=>{
 const m=pageModel;
 const [title,pids]=m.article.gloss[e.dataset.id][Number(e.dataset.num)];
 await ensure(pids);
 const texts=await Promise.all(pids.map(id=>articleFor(id)));
 if(m!==pageModel)return;
 const cards=pids.map((id,i)=>{
  const r=row(id);
  return `<div class="glimpse">${i===0||r.id!==owner(pids[i-1])?compact(r,vols[r.v]+' · '+r.area,id):''}<a class="sample" href="#${id}">${esc(paragraph(texts[i],id))}</a></div>`
 }).join('');
 sheet('随文读 · '+title,cards+`<a class="outline" href="#${pids[0]}">读此处全文</a>`);
};
function refList(ids,src){
 const mapping=new Map();
 for(const key of ids){
  const [kind,name,where,url]=src.sources[key];
  const tag=[kind,name,url].join('^');
  if(!mapping.has(tag))mapping.set(tag,{name,url,kind,notes:[]});
  mapping.get(tag).notes.push([key,where])
 }
 return Array.from(mapping.values()).map(item=>`<div class="ref"><small>${esc(item.kind)}</small><strong>${item.url?external(item.url,item.name):esc(item.name)}</strong>
 <details><summary>核对索引 · ${item.notes.length} 条</summary>${item.notes.map(([id,w])=>`<p>${esc(w)} <code>${esc(id)}</code></p>`).join('')}</details></div>`).join('')
}
function sourceNotes(src){
 const notes=src.notes.map(t=>`<p>${safeHTML(t)}</p>`).join('');
 return `<div class="article-note">${notes?'<h3>编注</h3>'+notes:''}${src.links.length?'<h3>延伸阅读</h3>'+src.links.map(([label,url])=>'<p>'+external(url,label)+'</p>').join(''):''}</div>`;
}
handlers.citation=async e=>{
 const m=pageModel,pid=e.dataset.id||locator().id;
 const src=await load('cite/'+bkOf(pid));if(m!==pageModel)return;
 sheet('本段出处',`<a class="sample" href="#${pid}">${esc(paragraph(m.article,pid))}</a>${refList(src.paras[pid]||[],src)}<button class="textlink" data-do="allCites">全篇出处与编注 ${icon('next',17)}</button>`);
};
handlers.allCites=async()=>{
 const {r,article}=pageModel,src=await load('cite/'+bkOf(r.id));
 if(pageModel?.r!==r)return;
 const all=article.parts.map(([id,t,lines])=>`<details class="citesection"><summary>${esc(t||'篇首')} · ${lines.length} 段</summary>${lines.map((s,i)=>`<button data-do="citation" data-id="${id}-p${i+1}"><small>${idx(i+1)}</small>${esc(s.slice(0,60))}${s.length>60?'…':''}${icon('next',15)}</button>`).join('')}</details>`).join('');
 sheet('全篇出处与编注',`<p class="atlas-text">选择一段查看其所据材料。${r.v==='x'?'编注与延伸阅读由本组小传共用。':''}</p>${all}${sourceNotes(src)}`);
};
handlers.flip=()=>{
 const m=pageModel;m.current=1-m.current;
 $('#front-art').innerHTML=artPanel(m.article,m.r,m.current);
 $('.switch-face').focus({preventScroll:true});
};
function galleryHTML(m){
 const pics=Object.values(m.article.images);
 return `<div class="gallery">${pics.map((p,n)=>`<button data-do="view" data-num="${n}">${imageTag(p.thumb||p.file)}<strong>${esc(p.t)}</strong><small>${esc(p.kind)}</small></button>`).join('')}</div>`
}
handlers.gallery=()=>sheet(pageModel.r.title+' · 插图',galleryHTML(pageModel),true,'gallery-sheet');
function infoPic(m,n){
 const keys=Object.keys(m.article.images);
 const id=keys[n],p=m.article.images[id];
 const anchor=(id===m.article.art&&m.article.anchor)||m.article.pins?.[id]||p.anchor;
 return {file:p.file,name:p.t,note:p.note||p.description||'',kind:p.kind,source:p.source,credit:p.credit,anchor}
}
function viewer(n,change=false){
 const m=pageModel;
 const count=m.photos?.length||Object.keys(m.article.images).length;
 n=(n+count)%count;
 const pic=m.photos?m.photos[n]:infoPic(m,n);
 const adjacent=count>1;
 const next=(label,d,ic)=>ib('viewNav',ic,label,'data-num="'+(n+d)+'"');
 const frame=`<div class="lightbox" data-now="${n}">
  <div class="visual"><button data-do="zoomPic" class="zoom" aria-label="放大或还原图片">${imageTag(pic.file,pic.name,'',true)}</button></div>
  <div class="photofooter"><div class="photorow">
   <span class="kind">${esc(pic.kind)}</span>
   ${pic.anchor?`<a class="inklink" href="#${esc(pic.anchor)}">读这一段 ${icon('next',14)}</a>`:''}
   ${!m.photos&&core.studies.includes(m.r.id)&&!n?`<a class="inklink" href="#study/${m.r.id}">画中人 ${icon('next',14)}</a>`:''}
   <div class="fliprail">${adjacent?next('上一张',-1,'prev')+'<span>'+(n+1)+' / '+count+'</span>'+next('下一张',1,'next'):''}${ib('zoomPic','fit','放大或还原图片')}</div>
  </div>${pic.note?`<p>${esc(pic.note)}</p>`:''}${pic.source?`<small>${external(pic.source,pic.credit||'图像来源')}</small>`:pic.credit?`<small>${esc(pic.credit)}</small>`:''}
 </div></div>`;
 sheet(pic.name||'插图',frame,true,'picture',change);
 let start;
 const zone=$('.visual',paper);
 zone.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 zone.addEventListener('touchend',e=>{
  if(!start||!adjacent||zone.classList.contains('big')||e.touches.length)return;
  const end=e.changedTouches[0],x=end.screenX-start.screenX,y=end.screenY-start.screenY;
  if(Math.abs(x)>Math.max(55,Math.abs(y)*2))viewer(n+(x<0?1:-1),true);
 },{passive:true});
}
handlers.view=node=>viewer(Number(node.dataset.num)||0);
handlers.viewNav=node=>viewer(Number(node.dataset.num),true);
handlers.zoomPic=()=>{
 const zone=$('.visual',paper);
 if(zone.classList.toggle('big'))zone.scrollLeft=(zone.scrollWidth-zone.clientWidth)/2;
};
function viewerKey(e){
 const box=$('.lightbox',paper);
 if(!box||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 if($('.visual',box).classList.contains('big'))return;
 e.preventDefault();viewer(+box.dataset.now+(e.key==='ArrowLeft'?-1:1),true)
}
handlers.related=async()=>{
 const {r,article:a,pid}=pageModel;
 const near=pid.split('-p')[0],edges=a.edges||[];
 await ensure(edges.map(u=>u[1]));
 if(pageModel?.r!==r)return;
 const pair=core.pairs[r.id];
 let groups=new Map();
 for(const [src,dst,note] of edges){
  if(!groups.has(src))groups.set(src,[]);
  groups.get(src).push([dst,note]);
 }
 const line=Array.from(groups).sort(([s],[t])=>s===near?-1:t===near?1:0).map(([src,links])=>`<section class="xref"><a class="label" href="#${src}">${esc(titleOf(a,src))} ${src===near?'<small>当前章</small>':''}</a>${links.map(([dst,note])=>compact(row(dst),note,dst)).join('')}</section>`).join('');
 const top=pair?`<button class="pairline" data-do="pair" data-key="${r.id}"><span>${icon('pair',17)} 对读</span><strong>${esc(pair)}</strong></button>`:'';
 sheet('隔卷互见',top+(line||'<p class="atlas-text">本篇暂无单列的互见条目。</p>')+'<a class="inklink" href="#pairs">浏览全部对读 '+icon('next',15)+'</a>');
};
async function pairSheet(which){
 const list=await load('pairs');
 const pair=typeof which==='string'?list.find(p=>p[0]===which):list[which];
 if(!pair)return;
 const [title,a,b,note]=pair;
 await ensure([...a[1],...b[1]]);
 const halves=await Promise.all([a,b].map(async([name,pids])=>{
  const r=row(pids[0]);
  const texts=await Promise.all(pids.map(p=>articleFor(p)));
  return `<section class="half">
   <div class="overline">${esc(name)}</div>${compact(r,vols[r.v]+' · '+heading(texts[0],pids[0]),pids[0])}
   ${pids.map((pid,n)=>`<a class="sample" href="#${pid}">${esc(paragraph(texts[n],pid))} ${icon('links',16)}</a>`).join('')}</section>`
 }));
 sheet(title,`<div class="halves">${halves.join('')}</div><div class="pairnote">${glint}<p>${esc(note)}</p></div>`,true,'pair-sheet');
}
handlers.pair=e=>pairSheet(e.dataset.key?core.pairs[e.dataset.key]:Number(e.dataset.num));
pages.set('pairs',async()=>{
 const list=await load('pairs');
 await ensure(list.flatMap(p=>[p[1][1][0],p[2][1][0]]));
 const items=list.map(([title,a,b],i)=>{
  const left=row(a[1][0]),right=row(b[1][0]);
  return `<button class="duo" data-do="pair" data-num="${i}"><span class="double-pic">${imageTag(left.thumb)}${imageTag(right.thumb)}</span>
   <span class="duoname"><strong>${esc(title)}</strong><small>${esc(left.title)}<i>与</i>${esc(right.title)}</small></span>${icon('next',17)}</button>`
 }).join('');
 return {title:'隔卷对读',markup:`<div class="wrap pairspage">${headingBar('隔卷对读',`<span class="paircount">${list.length} 则</span>`)}
 <p class="lede">同一封信，从寄信人和收信人两边读。选一则，并看散在不同篇章里的两段往事。</p>
 <div class="duos">${items}</div></div>${foot()}`}
});
pages.set('study',async(p,k)=>{
 if(!core.studies.includes(k))return;
 await ensure([k]);
 const study=await load('study/'+k),alt=!!(study.alternate&&p.alt==='yes');
 const t=alt?study.alternate:study,r=row(k);
 const flip=study.alternate?'<a class="outline" data-replace href="#study/'+k+(alt?'':'?alt=yes')+'">'+icon('swap',16)+' '+esc(study.flip[alt?1:0])+'</a>':'';
 const photos=[{file:t.file,kind:t.label,name:t.name+' · '+t.art,note:t.note,anchor:t.anchor},...t.examples.map(e=>({file:e.file,kind:e.label||'参照',name:e.label||e.title,source:e.page,credit:e.author,note:[e.title,e.date].filter(Boolean).join(' · ')}))];
 const back=`<button class="textlink" data-do="back" data-fallback="#album">${icon('prev',15)} 返回</button>`;
 const traces=Object.entries(t.traces||{}).filter(([word,pid])=>isText(pid)).map(([word,pid])=>`<a class="outline" href="#${esc(pid)}">${esc(word)}${icon('next',15)}</a>`).join('');
 const more=(study.kin||[]).filter(id=>core.studies.includes(id)).slice(0,3);
 const markup=`<div class="wrap study"><div class="bar">${back}<a class="inklink" href="#album">画中人 ${icon('grid',17)}</a></div>
  <div class="study-body">
    <button class="artstudy" aria-label="放大插画" data-do="view" data-num="0">${imageTag(t.file,t.name,'',true)}</button>
    <article>
    <div class="overline">${esc(t.name)} · ${esc(t.label)}</div><h1>${esc(t.art)}</h1>
    <p>${esc(t.note)}</p><p>${esc(t.compare)}</p>
    <div class="trace-links">${flip}${traces}</div>
    ${compact(r,'阅读原篇',r.id)}
    </article>
  </div>
  ${t.examples.length?`<div class="study-ref">${lineTitle('画面参照')}<div class="comparegrid">${t.examples.map((e,n)=>`<figure><button aria-label="查看${esc(e.label||e.title)}" data-do="view" data-num="${n+1}">${imageTag(e.file,e.label)}</button><figcaption><strong>${esc(e.label)}</strong><small>${external(e.page,e.author||e.title||'原帖')} ${esc(e.date)}</small></figcaption></figure>`).join('')}</div></div>`:''}
  <div class="sourcelist">${t.links.map(([title,url])=>external(url,title)).join('')}</div>
  ${more.length?`<div class="study-ref">${lineTitle('同卷参看')}<div class="shortgrid">${more.map(id=>compact(row(id),'画中人','study/'+id)).join('')}</div></div>`:''}
 </div>${foot()}`;
 return {markup,title:t.name+' · 画中人',model:{r,photos}};
});
