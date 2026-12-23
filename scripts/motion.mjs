import {readFileSync} from 'node:fs';
import {svg,rect,txt,repeat,shift,heading,greens,green,white,panel,esc} from './draw.mjs';
import {lit} from './letters.mjs';

// SVG is displayed through an image element. Keep the base artwork complete
// and opt into CSS animations only if the viewer permits motion.
export const motion = css =>
  '<style>@media (prefers-reduced-motion: no-preference){'+css+'}</style>\n';

export function hero(png,small,identity){
  const [w,h,x,y,pitch]=small?[420,346,20,190,5.22]:[880,288,303,68,7.56];
  const image='<image width="'+w+'" height="'+h+'" xlink:href="data:image/png;base64,'+png.toString('base64')+'"/>\n';
  const shine=repeat(73,col=>{
    const pixels=repeat(7,row=>lit(row,col)?
      rect(+(pitch*col).toFixed(2),+(pitch*row).toFixed(2),+(pitch*.82).toFixed(2),+(pitch*.82).toFixed(2),'#d0ffbc',1.2):'');
    return pixels?'<g class="shine" opacity="0" style="animation-delay:'+col*42+'ms">'+pixels+'</g>\n':'';
  });
  const cursor=small?rect(268,76,9,16,green,1):rect(466,39,8,14,green,1);
  return svg(w,h,identity,motion(`
    @keyframes sweep {0%,13%,100%{opacity:0} 4%{opacity:.92}}
    .shine{animation:sweep 6.6s ease-in-out infinite}
    @keyframes blink {0%,52%,100%{opacity:1} 65%,87%{opacity:.12}}
    .cursor{animation:blink 1.65s linear infinite}
  `)+image+shift(x,y,shine)+'<g class="cursor">'+cursor+'</g>');
}

// Selected paths from Simple Icons 16.41.0 (CC0). No network calls at render time.
export const tools=JSON.parse(readFileSync('scripts/stack.json','utf8'));
export const stackAlt='Tech stack · '+tools.map(t=>t.name).join(', ')+'.';
export function stack(small) {
  const w=small?420:880,cols=small?4:8,rows=Math.ceil(tools.length/cols);
  const height=rows*101+67, dx=(w-(small?16:40))/cols;
  let b=motion(`
    @keyframes focus {0%,15%,100%{opacity:0} 5%,8%{opacity:1}}
    .halo{animation:focus 12.8s ease-in-out infinite}
    @keyframes tint {0%,15%,100%{fill:#5cde77} 5%,8%{fill:#deffda}}
    .logo{animation:tint 12.8s ease-in-out infinite}
  `)+panel(w,height)+heading('Tech stack','$ ls ./tools');
  // One reusable 9x9 frame. Leave the centre clear for the logo.
  function frame(isLit){
    return repeat(81,i=>{
      const x=i%9,y=Math.floor(i/9);
      if(x>0&&x<8&&y>0&&y<8)return '';
      const fill=isLit?greens[2+((x+y)%3)]:((x+y)%4===0?'#1c462b':'#13301e');
      return rect(x*7-30.5,y*7-30.5,5,5,fill,1.15);
    });
  }
  b+='<defs><g id="frame">'+frame(false)+'</g><g id="active">'+frame(true)+'</g></defs>';
  tools.forEach(({name,path},i)=>{
    const delay='style="animation-delay:'+(i*800-400)+'ms"';
    const x=(small?8:20)+dx*(i%cols+.5),y=91+101*Math.floor(i/cols);
    const glow='<g class="halo" opacity="0" '+delay+'><use xlink:href="#active"/></g>';
    const icon='<path class="logo" '+delay+' fill="#5cde77" transform="translate(-18 -18) scale(1.5)" d="'+esc(path)+'"/>';
    b+=shift(x,y,'<use xlink:href="#frame"/>'+glow+icon+txt(0,52,name,small?13.5:14,white,true,'middle'));
  });
  return svg(w,height,stackAlt,b);
}
