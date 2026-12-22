import {svg,rect,txt,path,repeat,shift,heading,greens,green,white,muted,panel,border} from './draw.mjs';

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
  let b=panel(w,h)+heading('About','~/arnab-apk');
  b+=rect(18,54,w-36,h-72,'none',8,border)+txt(36,82,'$ cat about.txt',14,muted);
  const step=small?63:34;
  b+=path('M44 113 v'+(step*2),greens[3],2);
  bio.forEach(([label,body],i)=>{
    const y=113+step*i;
    b+=rect(38,y-6,12,12,greens[i?3:4])+txt(66,y+5,label,15,green,true);
    wrap(body,small?29:72).forEach((line,j)=>{b+=txt(small?123:153,y+5+j*20,line,small?14.4:16,white);});
  });
  return svg(w,h,'About Arnab Mandal',b);
}

export function projectHeading(small) {
  const w=small?420:880;
  let b=panel(w,67)+shift(0,3,heading('Projects','select a card to open'));
  if(!small) b+=repeat(24,i=>rect(568+i*12,29,9,9,greens[Math.floor(i/5)],1.5));
  return svg(w,67,'Selected projects',b);
}
const book=path('M2 2 Q2 0 4 0 H15 V17 H4 Q2 17 2 20 Z M2 20 H15 M5 2 V14');
function motif(id) {
  const icons={
    uma:['00111','00101','11101','10001','11000'],
    'market-events':['00001','00011','01011','01111','11111'],
    shenron:['00000','01010','10001','01010','00000'],
    roomi:['00100','10100','11101','11111','11111'],
    'model-studyplace':['01110','11011','10101','11011','01110']
  };
  return repeat(25,i=>rect(i%5*7,Math.floor(i/5)*7,5.6,5.6,greens[icons[id][Math.floor(i/5)][i%5]==='1'?2+((i*7)%3):0],1));
}
function route() {
  // Abstract route between three waypoints, not map data.
  const points=[[1,9],[2,9],[3,9],[4,9],[4,8],[4,7],[4,6],[4,5],[5,5],[6,5],[7,5],[8,5],[9,5],[9,6],[9,7],[10,7],[11,7],[12,7],[13,7],[13,6],[13,5],[13,4],[13,3],[13,2],[14,2],[15,2],[16,2]];
  let b=repeat(18*12,i=>rect(i%18*10,Math.floor(i/18)*10,8,8,greens[(i*19%17===1)?1:0],1.5));
  points.forEach(([x,y],i)=>{b+=rect(10*x,10*y,8,8,greens[2+Math.floor(i/10)],1.5);});
  for(const [x,y] of [points[0],points[10],points.at(-1)]) b+=rect(10*x-2,10*y-2,12,12,green,2,white);
  return b;
}
export function card(p,wide=false) {
  const w=wide?880:420;
  const lines=wrap(p.description,wide?70:41);
  const h=wide?209:p.id==='uma'?264:['shenron','market-events'].includes(p.id)?244:191;
  if(90+21*(lines.length-1)>h-44) throw Error('Card overflow: '+p.name);
  let b=panel(w,h)+shift(21,20,book)+txt(49,36,p.name,20,white,true)
    +txt(49,57,'github.com/Arnab-apk/'+p.repo,12.4,muted);
  b+=wide?shift(670,45,route()):shift(365,22,motif(p.id));
  lines.forEach((line,i)=>{b+=txt(22,90+i*21,line,wide?15:14.6);});
  b+=rect(22,h-32,10,10,p.color)+txt(41,h-22,p.stack.join(' · '),13.6,muted);
  if(!wide) b+=path('M384 '+(h-22)+' l10 -10 m-9 0 h9 v9',green,1.7);
  return svg(w,h,p.name,b);
}
