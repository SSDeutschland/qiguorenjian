// Adapted from the four print studies in huaye. Unique IDs also allow two open prints.
const frameShapes={
 jeht:'M0 111H20V84L72 31H144L210 2L276 31H348L400 84V111H420V650L360 710H60L0 650Z',
 furina:'M0 80Q84 14 150 20L210 0L270 20Q336 14 420 80V657Q330 710 210 720Q90 710 0 657Z',
 melus:'M0 78H19V50L50 18H89V0H331V18H370L401 50V78H420V588H400V610L370 641H341V660H79V641H50L20 610V588H0Z',
 timmie:'M0 0H420V530H0Z'
}
let printNo=0
function portrait(key,photo,region){
 const p=frameShapes[key], unique='frontispiece-'+(++printNo)+'-'
 const stamp=({蒙德:'MONDSTADT',璃月:'LIYUE',稻妻:'INAZUMA',须弥:'SUMERU',枫丹:'FONTAINE',纳塔:'NATLAN',挪德卡莱:'NOD-KRAI',至冬:'SNEZHNAYA'})[region]||'TEYVAT'
 const ht=key==='timmie'?530:key==='melus'?660:720
 const jewel=(x,y,s=1)=>'<use href="#plate-glint" transform="translate('+x+' '+y+') scale('+s+')"/>'
 const g=(n)=>'translate(210 '+ht/2+') scale('+(1+n/420)+' '+(1+n/ht)+') translate(-210 -'+ht/2+')'
 const rings=(cy,r1,r2)=>'<circle cx="210" cy="'+cy+'" r="'+r1+'"/><circle cx="210" cy="'+cy+'" r="'+r2+'"/>'
 let lace='', corners=''
 if(key==='jeht'){
   lace=rings(287,245,255)+'<path d="M210 -38L454 122V318L210 706L-34 318V122ZM210 -27L444 130V312L210 683L-24 312V130ZM-3 533L-41 597V672L49 750H371L461 672V597L423 533"/>'
   for(const d of [0,1]){
     const t=d?'translate(420 0) scale(-1 1)':''
     corners+='<g transform="'+t+'"><path d="M-41 430V541L-18 580V636L-2 662L64 728H150L184 728M17 7H116L67 18L2 78V21L44 21L17 50Z" stroke="currentColor" fill="none" stroke-width="2.6"/><path d="M-41 484L-32 515L-41 547L-49 515ZM21 23H39L21 42ZM-3 682L29 712H-3Z" fill="currentColor"/>'+jewel(-41,411,.93)+'</g>'
   }
 }else if(key==='furina'){
   lace=rings(258,246,264)+'<path d="M-32 558Q-56 263 0 52Q210-82 420 52Q476 263 452 558M-7 94C-106 320-65 708 210 750C485 708 526 320 427 94"/><ellipse cx="210" cy="359" rx="254" ry="380" />'
   for(let i=0;i<17;i++){
     const x=i*57%101-47+(i%2?412:0), y=(i*83%663)+15
     corners+=jewel(x,y,.38+i%3*.24)
   }
 }else if(key==='melus'){
   lace='<path d="M-33 209V38H-3V8H25V-22H395V8H423V38H453V209M-38 406V628H-6V654H28V684H392V654H426V628H458V406"/>'
   for(const x of [0,420]){
     for(const y of [0,660])corners+='<g transform="translate('+x+' '+y+') scale('+(x?-1:1)+' '+(y?-1:1)+')"><path d="M-9 158V29L29 -10H150M-20 99V12L16 -23H119M0 73L0 33L38 -1H72M-36 211V71L-15 50M70 -24L88 -37H158" fill="none" stroke="currentColor" stroke-width="2.8"/>'+jewel(0,0,.75)+'</g>'
   }
 }else{
   for(let x=0;x<=450;x+=25)corners+='<circle cx="'+(x-15)+'" cy="-18" r="6"/><circle cx="'+(x-15)+'" cy="548" r="6"/>'
   for(let y=7;y<538;y+=25)corners+='<circle cx="-18" cy="'+y+'" r="6"/><circle cx="438" cy="'+y+'" r="6"/>'
   corners='<g fill="var(--paper)">'+corners+'</g><g transform="translate(368 479) rotate(-13)" stroke="var(--ink)" opacity=".8" fill="none" stroke-width="2.5"><circle r="65"/><circle r="57"/><circle r="39"/><path d="M-108-19Q-70 0 -42-19M-109-7Q-70 12 -42-7M-109 5Q-70 24 -42 5"/><path id="town" d="M-48 0A48 48 0 1 1 48 0"/><text fill="var(--ink)" stroke="none" text-anchor="middle" font-size="15" letter-spacing="2"><textPath href="#town" startOffset="50%">'+stamp+'</textPath></text>'+jewel(0,0,2.1)+'</g>'
 }
 let mark=key==='timmie'?'':jewel(210,-25,1.27)+jewel(210,ht+17,1.14)
 const svg='<svg class="print" viewBox="-63 -54 546 '+(ht+113)+'" aria-hidden="true"><defs><clipPath id="crop"><path d="'+p+'"/></clipPath><linearGradient id="leafGold" x1="0%" x2="90%" y1="0%" y2="100%"><stop stop-color="var(--foil)"/><stop offset=".3" stop-color="var(--shine)"/><stop offset=".57" stop-color="var(--foil)"/><stop offset=".78" stop-color="var(--shine)"/><stop offset="1" stop-color="var(--foil)"/></linearGradient></defs>'+
  '<g fill="none" stroke="currentColor" stroke-width="1.45" opacity=".82">'+lace+'</g>'+
  '<path transform="'+g(34)+'" d="'+p+'" fill="var(--mount)" stroke="url(#leafGold)" stroke-width="3"/>'+
  '<path transform="'+g(21)+'" d="'+p+'" fill="none" stroke="url(#leafGold)" stroke-width="1.5"/>'+
  '<image x="0" y="0" width="420" height="720" preserveAspectRatio="xMidYMid slice" clip-path="url(#crop)" href="'+photo.p+'"/>'+
  '<path d="'+p+'" stroke="url(#leafGold)" fill="none" stroke-width="4"/>'+corners+mark+'</svg>'
 return svg.replace(/(crop|leafGold|town)\b/g,unique+'$1')
}
