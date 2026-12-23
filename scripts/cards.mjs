import {svg,rect,txt,path,repeat,shift,heading,greens,green,white,muted,panel,border} from './draw.mjs';
import {motion,timing,cue} from './sequence.mjs';

export const bio=[
  ['me','I like building software people can use together.'],
  ['uma','Plan a walk through Kolkata with friends.'],
  ['roomi','Listen to the same song miles apart.']
];
function wrap(s,n) {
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

export function projectHeading(small) {
  const w=small?420:880;
  let b=panel(w,67)+timing+cue('line',0,shift(0,3,heading('Projects','select a card to open')));
  const n=small?7:24;
  b+=repeat(n,i=>cue('tile',200+i*1450/n,rect(w-24-12*n+i*12,29,9,9,greens[Math.floor(i*5/n)],1.5)));
  return svg(w,67,'Selected projects',b);
}
const book=path('M2 2 Q2 0 4 0 H15 V17 H4 Q2 17 2 20 Z M2 20 H15 M5 2 V14');
function motif(id) {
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
  return repeat(25,i=>rect(i%5*7,Math.floor(i/5)*7,5.6,5.6,greens[icons[id][Math.floor(i/5)][i%5]==='1'?2+((i*7)%3):0],1));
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
export function card(p,wide=false,index=0) {
  const w=wide?880:420;
  const lines=wrap(p.description,wide?70:41);
  const h=wide?209:p.id==='uma'?264:['shenron','market-events'].includes(p.id)?244:191;
  if(90+21*(lines.length-1)>h-44) throw Error('Card overflow: '+p.name);
  const start=180+index*330;
  let b=panel(w,h)+timing+cue('line',start,shift(21,20,book)+txt(49,36,p.name,20,white,true)
    +txt(49,57,'github.com/Arnab-apk/'+p.repo,12.4,muted));
  b+=cue('tile',start+170,wide?shift(670,45,route()):shift(365,22,motif(p.id)));
  lines.forEach((line,i)=>{b+=cue('copy',start+260+i*55,txt(22,90+i*21,line,wide?15:14.6));});
  b+=cue('line',start+630,rect(22,h-32,10,10,p.color)+txt(41,h-22,p.stack.join(' · '),13.6,muted));
  if(!wide) b+=path('M384 '+(h-22)+' l10 -10 m-9 0 h9 v9',green,1.7);
  return svg(w,h,p.name,b);
}
