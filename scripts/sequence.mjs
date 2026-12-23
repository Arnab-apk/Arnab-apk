import {bg,svg,rect,txt,repeat,shift,green,muted,panel} from './draw.mjs';
import {lit} from './letters.mjs';

// Each image has its own clock on GitHub. Positive delays and backwards fill
// make the first pass start at the same stage as later passes.
export const motion = css =>
  '<style>@media (prefers-reduced-motion: no-preference){'+css+'}</style>\n';
export function cue(kind,ms,body) {
  return '<g class="'+kind+'" style="animation-delay:'+Math.round(ms)+'ms">'+body+'</g>\n';
}
export const timing=motion(`
  .line,.tile,.drop,.type,.branch,.copy{animation:appear 14s ease-out infinite both;transform-box:fill-box;transform-origin:center}
  @keyframes appear {0%{opacity:0;transform:translateY(4px)} 3%,90%{opacity:1;transform:none} 93%,100%{opacity:0}}
  .tile{animation-name:pop}
  @keyframes pop {0%{opacity:0;transform:scale(.05)} 1.7%{opacity:1;transform:scale(1.08)} 2.6%,90%{opacity:1;transform:none} 93%,100%{opacity:0;transform:scale(.05)}}
  .drop{animation-name:fall}
  @keyframes fall {0%{opacity:0;transform:translateY(-46px)} 2.7%{opacity:1;transform:translateY(2px)} 3.7%,90%{opacity:1;transform:none} 93%,100%{opacity:0;transform:translateY(6px)}}
  .branch{animation-name:grow;transform-origin:top}
  @keyframes grow {0%{transform:scaleY(0)} 4%,90%{transform:scaleY(1)} 93%,100%{transform:scaleY(0)}}
  .type{animation-name:type;animation-timing-function:steps(20,end)}
  @keyframes type {0%,94%,100%{clip-path:inset(0 100% 0 0)} 7%,93%{clip-path:inset(0 0 0 0)}}
  .copy{animation-name:read}
  @keyframes read {0%{opacity:.24;transform:translateY(4px)} 3%,94%{opacity:1;transform:none} 97%,100%{opacity:.24}}
`);

// Bin the 56x56 portrait into concentric bands. A single path per band
// avoids creating thousands of CSS animations. The supplied pixels remain intact.
function radial(small) {
  const bins=Array.from({length:44},()=>[]);
  for(let y=0;y<56;y++)for(let x=0;x<56;x++){
    const jitter=((x*47+y*23+x*y*31)%37)/12;
    const k=Math.floor(Math.hypot(x-27.5,y-27.5)+jitter);
    bins[k].push('M'+x+' '+y+'h1.06v1.06H'+x+'z');
  }
  const edge=small?148:244,at=small?20:22;
  return '<g fill="'+bg+'" opacity="1" transform="translate('+at+' '+at+') scale('+edge/56+')" shape-rendering="crispEdges">'+
    bins.map((paths,i)=>paths.length?cue('shutter',i*34,'<path d="'+paths.join('')+'"/>'):'').join('')+'</g>';
}

export function hero(png,small,identity){
  const [w,h,x,y,pitch]=small?[420,346,20,190,5.22]:[880,288,303,68,7.56];
  const image='<image width="'+w+'" height="'+h+'" xlink:href="data:image/png;base64,'+png.toString('base64')+'"/>\n';
  const css=motion(`
    .effects{opacity:1}
    .shutter,.cover,.scramble,.shine{opacity:0;animation:open 14s linear infinite both}
    @keyframes open {0%{opacity:1} 1.6%,89%{opacity:0} 91%,100%{opacity:1}}
    .cover{animation-name:unveil}
    @keyframes unveil {0%{opacity:1} 3%,89%{opacity:0} 91%,100%{opacity:1}}
    .scramble{animation-name:resolve}
    @keyframes resolve {0%,10.8%{opacity:1} 13%,90%{opacity:0} 91%,100%{opacity:1}}
    .shine{animation-name:gleam}
    @keyframes gleam {0%,20%,27%,100%{opacity:0} 23%{opacity:.9}}
    @keyframes blink {0%,52%,100%{opacity:1} 65%,87%{opacity:.12}}
    .cursor{animation:blink 1.65s linear infinite}
  `);
  const palette=['#11241a','#11241a','#12271b','#0b3b24','#0e502c','#007536','#27a840','#42d757'];
  const columns=repeat(73,col=>{
    const left=+(pitch*col).toFixed(2),size=+(pitch*.82).toFixed(2);
    let scatter='',name='';
    for(let row=0;row<7;row++){
      const seed=(col*73+row*139+row*col*13+row*row*7+col*col*3)%101;
      const top=+(pitch*row).toFixed(2);
      const index=Math.floor(8*(seed/101)**1.85);
      scatter+=rect(left,top,size,size,palette[index],1.2);
      if(lit(row,col)) name+=rect(left,top,size,size,'#d0ffbc',1.2);
    }
    const lid=rect(left-.24,-.5,pitch+.48,7*pitch+1,bg,0);
    return cue('scramble',col*27,lid+scatter)+cue('cover',col*25,lid)+cue('shine',col*31,name);
  });
  const cursor=small?rect(268,76,9,16,green,1):rect(466,39,8,14,green,1);
  const wipe=(ms,x,y,w,h)=>cue('cover',ms,rect(x,y,w,h,bg,0));
  const captions=small?
    wipe(0,180,39,221,63)+wipe(1450,180,108,221,41)+wipe(1240,15,241,391,34)+wipe(1480,15,276,390,58):
    wipe(0,295,28,230,31)+wipe(1250,718,125,150,28)+wipe(1240,295,154,558,35)+wipe(1440,295,193,550,32)+wipe(1600,295,228,180,35);
  return svg(w,h,identity,css+image+'<g class="cursor">'+cursor+'</g><g class="effects" opacity="0">'+
    radial(small)+shift(x,y,columns)+captions+'</g>');
}

export function footer(small) {
  const w=small?420:880,h=small?126:132;
  const n=small?31:60,pitch=(w-48)/n;
  let body=panel(w,h)+timing+cue('type',150,txt(24,36,'$ git remote get-url origin',15,'#e9f7ec',true));
  body+=repeat(n,i=>cue('tile',980+Math.round(1850*i/n),rect(+(24+i*pitch).toFixed(2),55,+(pitch-2).toFixed(2),12,['#113c25','#0d562f','#087835','#26a647',green][Math.floor(i*5/n)],2)));
  body+=cue('line',2800,txt(24,101,'https://github.com/Arnab-apk/Arnab-apk.git',small?13.8:15,green,true));
  if(!small)body+=cue('line',3050,txt(w-24,101,'branch / arnab',14,muted,false,'end'));
  return svg(w,h,'Profile repository on GitHub',body);
}
