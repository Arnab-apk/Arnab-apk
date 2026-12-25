import {createHash} from 'node:crypto';
import {svg,rect,txt,path,repeat,shift,heading,greens,green,white,muted,panel,border} from './draw.mjs';
import {motion,timing,cue} from './sequence.mjs';

export const bio=[
  ['me','I like building software people can use together.'],
  ['uma','Plan a walk through Kolkata with friends.'],
  ['roomi','Listen to the same song miles apart.']
];
export function wrap(s,n) {
  const lines=[''];
  for(const word of s.split(' ')){
    if(lines.at(-1).length+word.length+1>n) lines.push(word);
    else lines[lines.length-1]=(lines.at(-1)+' '+word).trim();
  }
  return lines;
}
export function about(small) {
  const w=small?420:880,h=small?307:229;
  let b=panel(w,h)+timing+cue('line',80,heading('About','~/arnab-apk'));
  b+=rect(18,54,w-36,h-72,'none',8,border)+cue('type',320,txt(36,82,'$ cat about.txt',14,muted));
  const step=small?63:34;
  b+=cue('branch',1160,path('M44 113 v'+(step*2),greens[3],2));
  bio.forEach(([label,body],i)=>{
    const y=113+step*i;
    const delay=1130+i*410;
    b+=cue('tile',delay,rect(38,y-6,12,12,greens[i?3:4]))+cue('line',delay+60,txt(66,y+5,label,15,green,true));
    wrap(body,small?29:72).forEach((line,j)=>{b+=cue('line',delay+130+j*100,txt(small?123:153,y+5+j*20,line,small?14.4:16,white));});
  });
  return svg(w,h,'About Arnab Mandal',b);
}

export function contactButton(label,i,small) {
  const w=(i===1?34:33)*(small?4:10), h=small?49:66;
  const gap=small?4:7, offset=i===0?0:gap;
  const inner=w-gap*(i===1?2:1);
  const icons=[
    path('M3 6 H21 V20 H3 Z M8 6 V3 H16 V6 M3 11 L12 14 L21 11 M12 12 V16',green,1.9),
    '<rect width="21" height="21" x="1" y="1" rx="3" fill="'+green+'"/><circle cx="6" cy="6" r="1.65" fill="#09150e"/><path fill="#09150e" d="M4.6 9h2.8v9.7H4.6zM10 9h2.7v1.4Q14 8.5 16.2 9Q19 9.4 19 13v5.7h-2.9V13q0-1.8-1.5-1.8-1.8 0-1.8 2.2v5.3H10z"/>',
    path('M2 5 H22 V19 H2 Z M2 6 L12 13 L22 6',green,1.9)
  ];
  const size=small?14.5:19,icon=small?17:24;
  const left=small?(inner-label.length*size*.58-icon-7)/2:25;
  const glyph=shift(left,(h-icon)/2,'<g transform="scale('+icon/24+')">'+icons[i]+'</g>');
  const arrow=small?'':shift(inner-42,23,path('M2 17 L16 3 M4 3 H16 V15',muted,2));
  return svg(w,h,label,shift(offset,0,panel(inner,h)+glyph+
    txt(left+icon+(small?7:15),h/2+size*.33,label,size,white,true)+arrow));
}

export function projectHeading(small) {
  const w=small?420:880;
  let b=panel(w,67)+timing+cue('line',0,shift(0,3,heading('Selected projects')));
  const n=small?7:24;
  b+=repeat(n,i=>cue('tile',200+i*1450/n,rect(w-24-12*n+i*12,29,9,9,greens[Math.floor(i*5/n)],1.5)));
  return svg(w,67,'Selected projects',b);
}

export function forkHeading(count,small) {
  const w=small?420:880;
  const label=count+' picks';
  let b=panel(w,67)+timing+shift(0,3,heading('Fork catalog',label));
  if(!small) b+=repeat(24,i=>cue('tile',180+i*60,rect(296+i*12,29,9,9,greens[Math.floor(i/5)],1.5)));
  b+=txt(w-51,39,'Project ideas',small?14:15,white,true,'end');
  b+=cue('line',450,shift(w-39,26,path('M1 13 L13 1 M2 1 H13 V12',green,1.8)));
  return svg(w,67,'Fork catalog · '+label+' · Project ideas',b);
}

export function forkSection(title,index,total,small) {
  const w=small?420:880;
  const number=String(index+1).padStart(2,'0');
  const x=w-22-total*16;
  const body=panel(w,46)+txt(22,29,number,15,green,true)+txt(57,29,title,16,white,true)+
    repeat(total,i=>rect(x+i*16,18,10,10,i===index?green:greens[1]));
  return svg(w,46,title,body);
}

export function forkCard(item) {
  const lines=wrap(item.use,40);
  if(lines.length>2 || lines.some(s=>s.length>40) || item.name.length>29)
    throw Error('Fork card overflow: '+item.name);
  const icon=path('M3 4 V8 Q3 11 10 11 T17 8 V4 M10 11 V17',greens[3],2)+
    rect(0,0,6,6,green,1)+rect(14,0,6,6,green,1)+rect(7,15,6,6,green,1);
  const body=panel(420,100)+shift(21,17,icon)+txt(53,33,item.name,17,white,true)+
    path('M385 33 l11 -11 m-10 0 h10 v10',green,1.7)+
    lines.map((line,i)=>txt(21,60+i*20,line,14.6,muted)).join('');
  // Symmetric gutters keep cards centred and separated when a pair wraps.
  return svg(432,108,item.name,shift(6,4,body));
}
const book=path('M2 2 Q2 0 4 0 H15 V17 H4 Q2 17 2 20 Z M2 20 H15 M5 2 V14');
// A mirrored 5x5 pattern from the repo name, for cards without a hand-drawn one.
function pattern(repo) {
  const bytes=createHash('sha256').update(repo).digest();
  const half=[...bytes.subarray(0,15)].map((v,i)=>[v,i]).sort(([a],[b])=>b-a).slice(0,8).map(([,i])=>i);
  return repeat(5,y=>repeat(5,x=>half.includes(y*3+Math.min(x,4-x))?'1':'0')+' ').trim().split(' ');
}
function motif({id,repo}) {
  if(id==='uma') return route(true);
  if(id==='roomi') {
    const bars=[3,4,5,2,4];
    return motion(`
      @keyframes level {0%,100%{transform:scaleY(.45)} 20%{transform:scaleY(1)} 55%{transform:scaleY(.6)} 78%{transform:scaleY(.85)}}
      .bar{animation:level 1.9s ease-in-out infinite;transform-box:fill-box;transform-origin:bottom}
    `)+repeat(5,x=>'<g class="bar" style="animation-delay:-'+x*470+'ms">'+
      repeat(bars[x],y=>rect(7*x,28-7*y,5.6,5.6,greens[Math.min(4,y+2)],1))+'</g>');
  }
  const icons={
    'market-events':['00001','00011','01011','01111','11111'],
    shenron:['00000','01010','10001','01010','00000'],
    'model-studyplace':['01110','11011','10101','11011','01110']
  };
  const rows=icons[id]||pattern(repo);
  return repeat(25,i=>rect(i%5*7,Math.floor(i/5)*7,5.6,5.6,greens[rows[Math.floor(i/5)][i%5]==='1'?2+((i*7)%3):0],1));
}
function route(compact=false) {
  // Abstract route between three waypoints, not map data.
  const points=compact?[[0,4],[0,3],[0,2],[1,2],[2,2],[2,1],[2,0],[3,0],[4,0],[4,1],[4,2]]
    :[[1,9],[2,9],[3,9],[4,9],[4,8],[4,7],[4,6],[4,5],[5,5],[6,5],[7,5],[8,5],[9,5],[9,6],[9,7],[10,7],[11,7],[12,7],[13,7],[13,6],[13,5],[13,4],[13,3],[13,2],[14,2],[15,2],[16,2]];
  const cols=compact?5:18;
  let b=repeat(cols*(compact?5:12),i=>rect(i%cols*10,Math.floor(i/cols)*10,8,8,greens[(i*19%17===1)?1:0],1.5));
  points.forEach(([x,y],i)=>{b+=rect(10*x,10*y,8,8,greens[2+Math.floor(i/10)],1.5);});
  for(const [x,y] of [points[0],points[compact?4:10],points.at(-1)]) b+=rect(10*x-2,10*y-2,12,12,green,2,white);
  b+=motion(`
    @keyframes visit {0%,16%,100%{opacity:0} 3%{opacity:1}}
    .step{animation:visit 6s ease-out infinite}
  `);
  points.forEach(([x,y],i)=>{
    b+='<g class="step" opacity="0" style="animation-delay:'+i*(compact?360:150)+'ms">'+rect(x*10,y*10,8,8,'#e8ffde',1.5)+'</g>';
  });
  return compact?'<g transform="scale(.7)">'+b+'</g>':b;
}
// Height belongs to the place, so a new project lines up with its neighbour.
const tall=index=>index===0?244:index<3?224:171;
export const room=index=>Math.floor((tall(index)-114)/21)+1;
export function card(p,wide=false,index=0) {
  const w=wide?880:420;
  const lines=wrap(p.description,wide?70:41);
  const h=wide?189:tall(index);
  if(70+21*(lines.length-1)>h-44) throw Error('Card overflow: '+p.name);
  const start=180+index*330;
  let b=panel(w,h)+timing+cue('line',start,shift(21,20,book)+txt(49,36,p.name,20,white,true));
  b+=cue('tile',start+170,wide?shift(670,35,route()):shift(365,14,motif(p)));
  lines.forEach((line,i)=>{b+=cue('copy',start+260+i*55,txt(22,70+i*21,line,wide?15:14.6));});
  b+=cue('line',start+630,rect(22,h-32,10,10,p.color)+txt(41,h-22,p.stack.join(' · '),13.6,muted));
  b+=path('M'+(wide?625:384)+' '+(h-22)+' l10 -10 m-9 0 h9 v9',green,1.7);
  return index===0?svg(w,h,p.name,b):svg(w+7,h,p.name,shift(index%2?0:7,0,b));
}
