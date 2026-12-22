// Only needed to change the portrait or the two header PNGs.
// Run with Node 22+ and @resvg/resvg-js 2.6.2 installed locally.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {Resvg} from '@resvg/resvg-js';
import {svg,rect,txt,path,repeat,shift,greens,green,white,muted,panel,legend} from './draw.mjs';

const avatar=readFileSync(process.argv[2]).toString('base64');
const portrait=(x,y,w)=>`<image x="${x}" y="${y}" width="${w}" height="${w}" xlink:href="data:image/png;base64,${avatar}"/>`;
const glyphs={
  A:[14,17,17,31,17,17,17],r:[0,0,22,25,16,16,16],n:[0,0,30,17,17,17,17],
  a:[0,0,14,1,15,17,15],b:[16,16,30,17,17,17,30],M:[17,27,21,21,17,17,17],
  d:[1,1,15,17,17,17,15],l:[12,4,4,4,4,4,14],' ':[0,0,0,0,0,0,0]
};
function letters(x,y,pitch) {
  const name='Arnab Mandal';
  return shift(x,y,repeat(7,row=>repeat(73,col=>{
    const k=col-1, code=glyphs[name[Math.floor(k/6)]]?.[row]||0;
    const on=k>=0 && k%6<5 && (code & (16 >> (k%6)));
    const color=on?['#39d353','#49df5b','#38d454','#30c94e','#42da59'][(row*7+col*3)%5]:greens[0];
    return rect(+(col*pitch).toFixed(2),+(row*pitch).toFixed(2),pitch*.82,pitch*.82,color,pitch*.2);
  })));
}
const schoolIcon=path('M1 6 L10 1 L19 6 L10 11 Z M4 8 V13 Q10 18 16 13 V8 M19 6 V13');
const alt='Arnab Mandal · Computer Science and Engineering undergraduate at Academy of Technology · @Arnab-apk';
function hero(small) {
  if (small) return svg(420,346,alt,panel(420,346)+portrait(20,20,148)
    +txt(187,61,'~/arnab-apk',16,muted)+txt(187,90,'$ whoami',17,white,true)
    +txt(187,135,'@Arnab-apk',18,green,true)+letters(20,190,5.22)
    +txt(20,267,'Computer Science & Engineering',20,white,true)
    +txt(20,296,'Undergraduate',16,muted)+shift(20,311,schoolIcon)+txt(48,325,'Academy of Technology',16,muted));
  return svg(880,288,alt,panel(880,288)+portrait(22,22,244)
    +txt(303,51,'~/arnab-apk $ whoami',14,muted)+letters(303,68,7.56)+legend(725,132)
    +txt(303,181,'Computer Science & Engineering',24,white,true)
    +shift(303,200,schoolIcon)+txt(332,214,'Undergraduate at Academy of Technology',16,muted)
    +txt(303,248,'@Arnab-apk',16,green,true));
}
mkdirSync('assets/grid',{recursive:true});
for (const small of [false,true]) {
  const image=new Resvg(hero(small),{fitTo:{mode:'zoom',value:2},font:{defaultFontFamily:'Consolas'}}).render();
  writeFileSync('assets/grid/hero'+(small?'-small':'')+'.png',image.asPng());
}
