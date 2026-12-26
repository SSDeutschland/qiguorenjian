'use strict';
const featured=['b16','s20','z12','s05d','b11','x01-2'];
const startNames=['逐神与旧约','权柄与家业','人间行迹','市井与乡野','诸国兴替','山川与城镇'];
function tile(r,theme='portrait',to=r.id,label='',sub=''){
 const front=theme==='hot';
 return `<a class="tile ${theme}" href="#${esc(to)}">
   <span class="tilebox">${imageTag(r.thumb,'','tileimg',front)}<i>${icon('book',18)}</i></span>
   <strong>${esc(label||shortTitle(r))}</strong>
   <small>${esc(sub||[r.familiar,r.v==='x'&&!front?r.topic||r.area:r.region].filter(Boolean).join(' · '))}</small></a>`
}
function coverPage(){
 const last=profile.recents[0];
 const start=last?`<a class="primary continue" href="#${esc(last.pid)}">${icon('book',19)}<span>续读 · ${esc(row(last.id||last.pid)?.title||last.title)}</span></a>`:
 `<a class="primary" href="#b01">${icon('book',19)} 从卷首读起</a>`;
 return `<section class="cover" aria-label="卷首">
  ${imageTag(core.cover.file,'蒙德城外，提米在桥头向飞鸽挥手。','panorama',true)}
  <div class="covercopy"><p class="rubric"><i></i>提瓦特纪传与史志<i></i></p>
  <h1>七国人间<span class="seal">图文版</span></h1>
  <div class="cover-actions">${start}<a class="inklink" href="#catalog">六卷图录${icon('next',15)}</a></div></div>
  <a href="#${core.coverPid}" class="scene-note" title="${esc(core.coverNote)}">${icon('art',16)} 桥上的来信 ${icon('next',14)}</a>
 </section>
 <div class="wrap">
 <section class="section first">
  <div class="bar">${lineTitle('人物选读')}<div class="flex featured-actions"><a class="textlink" href="#album">画中人${icon('next',15)}</a><a class="textlink" href="#catalog?vol=all">纪传图录${icon('next',15)}</a></div></div>
  <div class="grid picks">${featured.map(id=>tile(rows.get(id),'hot')).join('')}</div>
 </section>
 <section class="section volumes">
  <div class="bar">${lineTitle('全书六卷')}<button class="textlink" data-do="about">编读说明${icon('next',15)}</button></div>
  <div class="sixes">${Object.entries(vols).map(([v,t],i)=>`<a href="#catalog?vol=${v}"><small>卷${'一二三四五六'[i]}</small><strong>${t}</strong><span>${startNames[i]}</span><small>${fmt(core.counts[v])} 篇</small>${icon('next',16)}</a>`).join('')}</div>
 </section>
 <section class="section highlights">
 <a href="#map" class="map-intro"><img loading="lazy" alt="" src="world.svg"><div><small>按地读史</small><h2>提瓦特舆图</h2><span>循山海访故人</span></div></a>
 <a href="#pairs" class="pair-intro"><div><small>隔卷对读</small><h2>母亲唱过的地方</h2><span>婕德与父母的旧歌</span></div><i>${imageTag(rows.get('z12').thumb)}</i><i>${imageTag(rows.get('g16').thumb)}</i></a>
 </section>
 </div>${foot()}`;
}
pages.set('front',coverPage);
function headingBar(title,more='',small=''){
 return `<div class="headingbar"><div>${small?'<div class="overline">'+esc(small)+'</div>':''}<h1>${esc(title)}</h1></div>${more}</div>`;
}
function select(name,label,options,value,cls=''){
 return `<label class="select ${cls}"><select data-select="${name}" aria-label="${esc(label)}">${options.map(([v,t])=>`<option value="${esc(v)}"${v===value?' selected':''}>${esc(t)}</option>`).join('')}</select>${icon('down',16)}</label>`;
}
function formQuery(q,scope,text,clear=true){
 return `<form class="query" data-q="${scope}" role="search">${icon('search',20)}<input name="q" type="search" autocomplete="off" maxlength="90" aria-label="${esc(text)}" placeholder="${esc(text)}" value="${esc(q)}" enterkeyhint="search">${clear?`<button type="button" class="clear-it" data-do="clearQ" aria-label="清空" ${q?'':'hidden'}>${icon('close',16)}</button>`:''}</form>`;
}
function regionOptions(v){
 return [['','全部地区'],...categories.filter(n=>v.some(r=>hasRegion(r,n))).map(n=>[n,n])];
}
function repage(p,part,params,replace=false){
 const q={...p,...params};return queryURL(part,q);
}
function pagesMore(n,total,title='继续浏览'){
 return n<total?`<div class="more-row"><button class="outline" data-do="more">${title} ${icon('down',17)}</button><small>${fmt(n)} / ${fmt(total)}</small></div>`:'';
}
function filterMsg(message='换一个地区或关键词试试。'){
 return empty('没有符合条件的篇目',message,'<button class="outline" data-do="unfilter">清除筛选</button>')
}
function makeCatalogue(absolute){
 return async function(p,t,prev){
  const album=absolute;
  const part=album?'album':'catalog';
  const v=album?'all':Object.hasOwn(vols,p.vol)?p.vol:p.vol==='all'?'all':'b';
  if(v==='x')await withShorts();
  const studies=album?await load('plates'):[];
  const byId=new Map(studies.map(row=>[row[0],row]));
  const all=album?studies.map(a=>row(a[0])):(v==='all'?[...ordered.b,...ordered.s,...ordered.z]:ordered[v]).map(k=>row(k));
  const areas=regionOptions(all);
  const area=areas.some(([key])=>key===p.area)?p.area||'':'';
  const unit=all.filter(r=>hasRegion(r,area));
  if(area&&v==='x')unit.sort((a,b)=>Number(b.region===area)-Number(a.region===area));
  const q=p.q||'',word=norm(q);
  const topics=ids(unit.map(r=>r.topic));
  const grouped=v==='x'&&!!area&&topics.length>1;
  const topic=grouped&&topics.includes(p.topic)?p.topic:'';
  const list=p.view==='list';
  const sort=unit.filter(r=>(!topic||r.topic===topic)&&(!word||r.key.includes(word)||album&&norm(byId.get(r.id).slice(1,3).join('')).includes(word)));
  const take=list||v==='x'?48:24;
  const m={list,album,sort,byId,take,total:sort.length,howMany:Math.max(take,prev?.howMany||0),type:v==='x'?'short':v==='g'||v==='h'?'land':'portrait'};
  const tabs=Object.entries(vols).map(([c,s])=>`<a href="${esc(queryURL(part,{vol:c,view:p.view,area:regionOptions(c==='x'?[]:ordered[c].map(row)).some(([n])=>n===p.area)||c==='x'?p.area:''}))}" class="${c===v?'chosen':''}" ${c===v?'aria-current="page"':''}>${s}<small>${fmt(core.counts[c])}</small></a>`).join('');
  const mode=`<div class="seg views" role="group" aria-label="版式">${['grid','rows'].map((ic,i)=>`<a title="${i?'文字列表':'插画目录'}" aria-label="${i?'文字列表':'插画目录'}" ${!!i===list?'aria-current="true" class="on"':''} href="${esc(repage(p,part,{view:i?'list':''}))}">${icon(ic,19)}</a>`).join('')}</div>`;
  const nav=album?`<a class="textlink" href="#catalog?vol=all">纪传图录${icon('next',15)}</a>`:
    `<a class="textlink" href="#album">${icon('art',19)} 画中人 ${icon('next',15)}</a>`;
  const top=headingBar(album?'画中人':'六卷图录',nav);
  const albumNote=album?`<p class="lede">选取一百五十幅人物画，参照书中原段、游戏画面和画师笔下的不同形象。</p>`:'';
  const markup=`<div class="wrap shelves">
   ${top}${albumNote}
   ${album?'':`<nav class="booktabs" aria-label="按卷查看">${tabs}</nav>`}
   <div class="filters">${select('area','按地区筛选',areas,area)}
    ${grouped?select('topic','按故事筛选',[['','全部故事'],...topics.map(n=>[n,n])],topic,'topic'):''}
    ${formQuery(q,part,album?'人物、画名':v==='x'?'人物或故事':v==='h'||v==='g'?'篇名、地名或人物':'篇名、人物或别名')}
    ${mode}
   </div>
   <div class="statusline"><span role="status">${esc([album?'画册':v==='all'?'本纪、世家与列传':vols[v],area].filter(Boolean).join(' · '))}　${fmt(sort.length)} ${album?'幅':'篇'}</span>
    ${album?'':v==='g'?`<a href="${toMap(area)}">在舆图上看 ${icon('map',17)}</a>`:v==='x'?`<a href="#search">全书检索 ${icon('search',17)}</a>`:v==='all'?`<a href="#catalog">分卷看 ${icon('book',17)}</a>`:`<a href="${esc(queryURL('catalog',{vol:'all',area,view:p.view}))}">合看纪传 ${icon('grid',16)}</a>`}
   </div>
   <div id="results">${catDraw(m)}</div>
  </div>${foot()}`;
  return {markup,model:m,title:album?'画中人':v==='all'?'纪传图录':vols[v]+' · 图录'};
 }
}
function catDraw(m){
 if(!m.sort.length)return filterMsg();
 return `<div class="${m.list?'textgrid':m.type==='short'?'shortgrid':'grid '+m.type+'-grid'}">${catItems(m,0)}</div>${pagesMore(m.howMany,m.total)}`
}
function catItems(m,from){
 return m.sort.slice(from,m.howMany).map(r=>{
  let title=r.title,sub=(r.v==='x'?[r.area,r.topic]:[r.familiar,r.area]).filter(Boolean).join(' · '),to=r.id,thumb=r.thumb;
  if(m.album){
   const a=m.byId.get(r.id);title=a[1];sub=a[2];thumb=a[3];to='study/'+r.id;
  }
  if(m.list)return `<a href="#${to}" class="textrow"><small>${idx(r.no)}</small><span><strong>${esc(title)}</strong><small>${esc(sub)}</small></span>${icon('next',16)}</a>`;
  if(m.type==='short')return compact(r,sub);
  return tile({...r,thumb},m.type,to,title,sub);
 }).join('');
}
pages.set('catalog',makeCatalogue(false));
pages.set('album',makeCatalogue(true));
handlers.more=()=>{
 const m=pageModel;
 if(!m?.howMany)return;
 const old=m.howMany;m.howMany+=m.take;
 const results=$('#results');
 results.querySelector('.more-row')?.remove();
 if(m.draw){results.insertAdjacentHTML('beforeend',m.draw(old,m.howMany))}
 else{
  const box=results.firstElementChild;
  box.insertAdjacentHTML('beforeend',catItems(m,old));
  box.children[old]?.focus({preventScroll:true});
 }
 results.insertAdjacentHTML('beforeend',pagesMore(m.howMany,m.total));
 savePosition();
};
handlers.unfilter=()=>go(queryURL(route.name,{vol:route.p.vol,view:route.p.view}));
function excerpt(line,q){
 const from=line.toLocaleLowerCase().indexOf(q.toLocaleLowerCase());
 if(from<0)return esc(line.slice(0,125))+(line.length>125?'…':'');
 const left=Math.max(0,from-32),right=Math.min(line.length,from+q.length+66);
 return (left?'…':'')+esc(line.slice(left,from))+'<mark>'+esc(line.slice(from,from+q.length))+'</mark>'+esc(line.slice(from+q.length,right))+(right<line.length?'…':'');
}
function titleHits(q,vol=''){
 const keyword=norm(q);
 if(!keyword)return [];
 const scored=[];
 for(const r of rows.values()){
  if(vol&&r.v!==vol)continue;
  if(!r.key.includes(keyword))continue;
  const title=norm(r.title);
  const exact=title===keyword||norm(r.title.replace(/(本纪|世家|列传|合传|小传)$/u,''))===keyword;
  const known=r.familiar&&(norm(r.familiar)===keyword||r.alias.split(' ').some(n=>norm(n)===keyword));
  const pts=exact||known?0:title.startsWith(keyword)?1:title.includes(keyword)?2:norm(r.alias).includes(keyword)?3:5;
  scored.push([pts,r]);
 }
 return scored.sort((a,b)=>a[0]-b[0]).map(item=>item[1]);
}
function searchHits(results,q,full,prev){
 const take=30,howMany=Math.max(take,prev?.howMany||0);
 const draw=(i,j)=>results.slice(i,j).map(o=>{
  if(!full)return compact(o,[o.familiar,vols[o.v],o.area,o.topic].filter((n,k,a)=>n&&!a.slice(0,k).includes(n)).join(' · '));
  const [pid,s]=o,r=row(pid);
  return `<a class="hit" href="#${pid}"><div><small>${vols[r.v]} · ${esc(r.region)}</small><strong>${esc(r.title)}</strong>${icon('next',15)}</div><p>${excerpt(s,q)}</p></a>`
 }).join('');
 return {draw,take,total:results.length,howMany}
}
async function textHits(q,vol){
 const nameIndex=await load('search');
 const term=q.toLocaleLowerCase();const out=[];
 const tasks=[];
 for(const [name,n] of Object.entries(nameIndex)){
  if(vol&&vol!==name)continue;
  for(let i=0;i<n;i++)tasks.push('find/'+name+i)
 }
 const token=epoch;
 for(let i=0;i<tasks.length;i+=4){
  if(token!==epoch)return [];
  const batches=await Promise.all(tasks.slice(i,i+4).map(load));
  for(const items of batches)for(const p of items)if(p[1].toLocaleLowerCase().includes(term))out.push(p)
 }
 return out
}
function queryHome(){
 const terms=['木偶','白沙皇','提米','翘英庄','曙光车站','美露莘'];
 return `<div class="try"><h2>从这些名字开始</h2><div>${terms.map(t=>`<a class="outline" href="${esc(queryURL('search',{q:t}))}">${t}</a>`).join('')}</div>
 <p>可检索篇名、别名、地区和同一组故事。选「查正文」可在全书逐段查找原句。</p></div>`;
}
pages.set('search',async(p,slug,prev)=>{
 const q=(p.q||'').slice(0,90).trim(),full=p.scope==='all',vol=Object.hasOwn(vols,p.vol)?p.vol:'';
 let contents='',model=null;
 if(q){
  const [results]=await Promise.all([full?textHits(q,vol):withShorts().then(()=>titleHits(q,vol)),withShorts()]);
  const tabs=`<div class="seg searchtabs">${['篇名与人物','查正文'].map((label,i)=>`<a class="${!!i===full?'on':''}" href="${esc(queryURL('search',{q,scope:i?'all':'',vol}))}">${label}</a>`).join('')}</div>`;
  const filter=select('vol','限定卷别',[['','全六卷'],...Object.entries(vols)],vol);
  const link=`<a class="outline" href="${esc(queryURL('search',{q,scope:full?'':'all'}))}">${full?'查找篇名与人物':'在六卷正文中检索'}</a>`;
  model=searchHits(results,q,full,prev);
  const tagVol=vol?vols[vol]+' · ':'';
  contents=`<div class="scope">${tabs}${filter}</div><div class="statusline"><span role="status">${tagVol}找到 ${fmt(model.total)} ${full?'段正文':'篇'}</span></div>
   <div id="results">${model.total?model.draw(0,model.howMany)+pagesMore(model.howMany,model.total):empty('没有找到相关'+(full?'段落':'篇目'),'可以更换称呼，或将关键词缩短。',link)}</div>`
 }
 return {model,title:'检索全书',markup:`<div class="wrap finder">
 ${headingBar('检索全书',`<button class="textlink" data-do="back">${icon('prev',16)} 返回</button>`)}
 <div class="field">${formQuery(q,'search','搜索人物、篇名、地名或原句')}<button class="primary" type="button" data-do="submitQ">检索</button></div>
 <div id="matches">${contents||queryHome()}</div></div>${foot()}`}
});
afterRender.search=(prev,opts)=>{
 if(!route.p.q&&!prev?.y&&!opts?.field&&!matchMedia('(pointer:coarse)').matches)$('form[data-q] input')?.focus({preventScroll:true});
};
handlers.submitQ=()=>$('form[data-q=search]').requestSubmit();
let suggestionID=0;
document.addEventListener('input',async e=>{
 if(!e.target.matches('form[data-q="search"] input')||e.isComposing)return;
 const q=e.target.value.trim(),seq=++suggestionID;
 if(q)await withShorts();
 if(seq!==suggestionID||!e.target.isConnected)return;
 const found=q?titleHits(q).slice(0,6):[];
 $('#matches').innerHTML=q?`<div class="suggest">${found.map(r=>compact(r,[vols[r.v],r.area,r.topic].filter(Boolean).join(' · '))).join('')}
 <div class="scope"><button class="inklink" data-do="submitQ">全部篇名结果 ${icon('next',15)}</button><a class="inklink" href="${esc(queryURL('search',{q,scope:'all'}))}">查正文 ${icon('next',15)}</a></div></div>`:queryHome();
});
pages.set('shelf',async p=>{
 const recent=p.tab==='recent'||(!p.tab&&!profile.marks.length&&profile.recents.length);
 const list=recent?profile.recents:profile.marks;
 await ensure(list.map(u=>u.id));
 const content=list.filter(v=>row(v.id)).map(m=>{
  const r=row(m.id),detail=[vols[r.v],r.region,m.section!==r.title?m.section:''].filter(Boolean).join(' · ');
  const end=recent?`<small class="percent">${m.percent||0}%</small>`:
   ib('unset','mark','移除此书签','data-id="'+esc(m.pid)+'"',true);
  return `<div class="bookmark"><a href="#${esc(m.pid)}">${imageTag(r.thumb)}<span><strong>${esc(r.title)}</strong><small>${esc(detail)}</small>${m.s?`<p>${esc(m.s)}</p>`:''}</span></a>${end}</div>`
 }).join('');
 return {title:'书签与足迹',markup:`<div class="wrap finder library">${headingBar('书签与足迹',`<a href="#catalog" class="textlink">六卷图录 ${icon('next',16)}</a>`)}
 <div class="scope"><div class="seg"><a class="${recent?'':'on'}" href="#shelf?tab=marks">书签 ${profile.marks.length}</a><a class="${recent?'on':''}" href="#shelf?tab=recent">最近读过</a></div></div>
 <div class="only-local">${localOK?'保存在这台设备的当前浏览器中':'当前浏览器限制了本地存储，关闭后可能不会保留'}</div>
 ${content||empty(recent?'还没有阅读足迹':'留一枚书签',recent?'读过的篇目会在这里列出。':'点正文段末的书签，或用阅读页右上角的书签记录当前位置。','<a class="outline" href="#catalog">浏览图录</a>')}</div>${foot()}`}
});
handlers.unset=el=>{
 profile.marks=profile.marks.filter(m=>m.pid!==el.dataset.id);keep();
 go('#shelf?tab=marks',{force:true,replace:true,top:scrollY});flash('已移除书签')
};
