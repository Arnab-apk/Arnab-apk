import {timing,cue} from './sequence.mjs';
import {svg,rect,txt,shift,repeat,heading,greens,white,muted,panel,green,legend} from './draw.mjs';

function repos(d) {
  const year = Number(d.asOf.slice(0,4)), q = Math.floor((Number(d.asOf.slice(5,7))-1)/3);
  const rows = Array.from({length:8},(_,i)=>{
    const index=year*4+q-7+i;
    const key=Math.floor(index/4)+'-Q'+(index%4+1);
    return [key,d.quarters[key]||0];
  });
  const unit=Math.max(1,Math.ceil(Math.max(...rows.map(r=>r[1]))/9));
  let b=panel(433,276)+cue('line',50,heading('Repositories','created by quarter'));
  b+=txt(24,67,d.count+' public, excluding forks',14,muted);
  rows.forEach(([key,count],i)=>{
    const x=24+i*49, top=202-count/unit*12;
    const start=400+i*188;
    b+=repeat(Math.ceil(count/unit),r=>{
      const height=Math.min(1,count/unit-r)*10;
      return cue('drop',start+75*r,repeat(3,c=>rect(x+c*12,202-r*12-height,10,height,greens[Math.min(4,1+Math.floor(4*r/Math.ceil(count/unit)))],1.6)));
    });
    b+=cue('line',start+210+75*Math.ceil(count/unit),txt(x+17,top-6,count,15,white,true,'middle'));
    b+=txt(x+17,224,key.slice(-2),13,muted,false,'middle');
    if(i===0 || key.endsWith('Q1')) b+=txt(x+17,244,key.slice(0,4),13,white,false,'middle');
  });
  return b+txt(411,260,'As of '+d.asOf+' UTC',12,muted,false,'end');
}

function langs(d) {
  const entries = Object.entries(d.languages).sort(([a,x],[b,y])=>y-x||a.localeCompare(b,'en'));
  const total=entries.reduce((sum,[,n])=>sum+n,0);
  if(!total) throw Error('Missing languages');
  const groups=entries.slice(0,4);
  if(entries.length>4) groups.push(['Other',entries.slice(4).reduce((s,[,n])=>s+n,0)]);
  const colors=[green,greens[3],greens[2],greens[1],'#8eae9d'];
  let b=panel(433,276)+cue('line',980,heading('Languages','by primary language'));
  b+=txt(410,58,'repos',11,muted,false,'end');
  let pos=0,used=0;
  groups.forEach(([name,n],i)=>{
    const end=Math.round(100*(used+n)/total);
    for(let k=pos;k<end;k++) b+=cue('tile',1220+k*19,rect(22+k%10*17,62+Math.floor(k/10)*17,14.5,14.5,colors[i],2.1));
    const y=80+i*32;
    b+=cue('line',1280+350*i,rect(209,y-11,13,13,colors[i])+txt(231,y,name,13.7,white,true)+txt(410,y,n,15,white,true,'end'));
    used+=n; pos=end;
  });
  return b+txt(22,256,'1 tile ≈ 1% of '+total+' non-forks with a language',13,muted);
}

export function stats(d,small) {
  return svg(small?433:880,small?566:276,'Public repositories and primary languages',timing+repos(d)+shift(small?0:447,small?290:0,langs(d)));
}

export function runs(d) {
  let streak=0, best=0, last=-1, active=0;
  for(let i=0;i<d.levels.length;i++) {
    if(d.levels[i]==='0'){streak=0;continue;}
    streak++; active++;
    if(streak>best){best=streak;last=i;}
  }
  return {best,last,active};
}

export function contributions(d,small) {
  const {best,last,active}=runs(d);
  const w=small?440:880,h=small?324:247;
  let b=panel(w,h)+timing+cue('line',60,heading('Contributions',small?'':d.start+' to '+d.end));
  if(small)b+=txt(23,62,d.start+' to '+d.end,14,muted);
  const first=new Date(d.start), offset=first.getUTCDay(), weeks=Math.ceil((offset+d.levels.length)/7);
  const x0=small?20:63, y0=small?100:84, step=(small?400:546)/weeks;
  const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  let prev=-10;
  if(!small) for(const i of [1,3,5]) b+=txt(23,y0+i*step+8,['','Mon','','Wed','','Fri'][i],11,muted);
  for(let i=0;i<d.levels.length;i++){
    const day=new Date(+first+86400000*i),col=Math.floor((offset+i)/7), x=x0+col*step,y=y0+day.getUTCDay()*step;
    if((day.getUTCDate()===1 || i===0) && col-prev>=(small?5:3) && col<=weeks-3){
      b+=txt(x,y0-10,months[day.getUTCMonth()],small?12:11,muted);
      prev=col;
    }
    b+=cue('tile',450+col*41+day.getUTCDay()*19,rect(+x.toFixed(2),+y.toFixed(2),+(step-1.45).toFixed(2),+(step-1.45).toFixed(2),greens[d.levels[i]],1.65,i>last-best&&i<=last?'#cef1d2':'none'));
  }
  const foot=small?176:181;
  b+=rect(x0,foot-10,10,10,greens[2],1.5,'#cef1d2')+txt(x0+17,foot,'Longest streak',12,muted)+legend(small?296:480,foot-10);
  const labels=[['Contributions',d.total],['Active days',active],['Longest streak',best+' days']];
  if(small){
    b+=repeat(55,i=>rect(23+7.2*i,201,4,4,greens[0],.5));
    labels.forEach(([label,n],i)=>{b+=cue('line',1860+i*350,txt(23+i*135,238,label,13,muted)+txt(23+i*135,271,n,22,i===2?green:white,true));});
    b+=txt(23,303,'GitHub calendar · through '+d.end,13,muted);
  } else {
    b+=repeat(22,i=>rect(638,60+i*7.6,4,4,greens[0],.6));
    labels.forEach(([label,n],i)=>{b+=cue('line',1860+i*350,txt(668,71+i*58,label,13,muted)+txt(668,97+i*58,n,23,i===2?green:white,true));});
    b+=txt(63,218,d.total+' contributions across '+active+' days',15,white,true);
  }
  return svg(w,h,'GitHub contributions through '+d.end,b);
}
