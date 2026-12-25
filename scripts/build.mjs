// Run in the repository root. Offline by default. Node.js 22 or newer.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {refresh} from './data.mjs';
import {about,bio,card,projectHeading,contactButton,forkHeading,forkSection,forkCard} from './cards.mjs';
import {stats,contributions,runs} from './charts.mjs';
import {esc} from './draw.mjs';
import {stack,stackAlt} from './motion.mjs';
import {hero,footer} from './sequence.mjs';

const read = f=>readFileSync(f,'utf8').replaceAll('\r\n','\n');
const projects = JSON.parse(read('scripts/projects.json'));
const groups = JSON.parse(read('scripts/forks.json'));
const forks = groups.flatMap(g=>g.items);
const snapshot = 'scripts/snapshot.json';
const d = process.argv.includes('--refresh') ? await refresh() : JSON.parse(read(snapshot));
const files = new Map();
const root = 'assets/grid/';
const gh = 'https://github.com/Arnab-apk/';
const release = gh+'Hopping_Guide/releases/latest';
const listen = gh+'Roomi/commit/2654ba8961bbd50ceb17a0dbee845c0f1d1e5606';
const contacts=[
  ['Portfolio','https://arnab-portfolio-gilt.vercel.app/'],
  ['LinkedIn','https://www.linkedin.com/in/arnab-mandal-00200131a/'],
  ['Email','mailto:arnabmandal216@gmail.com']
];
const contact = contacts.map(([label,url])=>'['+label+']('+url+')').join(' · ');
const buttons = contacts.map(([label,url],i)=>{
  const base=root+label.toLowerCase();
  for(const small of [false,true]) files.set(base+(small?'-small':'')+'.svg',contactButton(label,i,small));
  return `<a href="${url}"><picture><source media="(max-width: 640px)" srcset="./${base}-small.svg"><img src="./${base}.svg" width="${i===1?34:33}%" alt="${label}"></picture></a>`;
}).join('');
const identity = 'Arnab Mandal · Computer Science and Engineering undergraduate at Academy of Technology · @Arnab-apk';
// Select motion in the outer document. Some clients don't pass the user's
// reduced-motion setting into an SVG loaded through an image element.
const wide=new Set(['hero','about','stack','stats','contributions','projects','uma','forks','footer']);
const animated=new Set([...wide,...projects.map(p=>p.id)]);
animated.delete('hero');
for(const group of groups) wide.add('forks-'+group.id);
function picture(id,alt,width='100%') {
  const mobile=wide.has(id);
  const ext=id==='hero'?'png':'svg';
  const motion=id==='hero'?'':animated.has(id)?'-motion':null;
  const parts=['<picture>'];
  const source=(query,file)=>parts.push(`  <source media="${query}" srcset="./${root}${id}${file}">`);
  const narrow='(max-width: 640px)', play='(prefers-reduced-motion: no-preference)';
  if(mobile){
    if(motion!==null) source(narrow+' and '+play,motion+'-small.svg');
    source(narrow,'-small.'+ext);
  }
  if(motion!==null) source(play,motion+'.svg');
  parts.push(`  <img src="./${root}${id}.${ext}" width="${width}" alt="${esc(alt)}">`,'</picture>');
  // Keep adjacent card links free of whitespace when GitHub formats inline pictures.
  return mobile ? parts.join('\n') : parts.map(part=>part.trim()).join('');
}
const linked = (p,body)=>`<a href="${gh+p.repo}">${body}</a>`;
const alt = p=>p.name+' — '+p.description+' '+p.stack.join(', ')+'. Open repository.';
const pair = (group,render=p=>picture(p.id,alt(p),'420')) =>
  '<p align="center">\n'+group.map(p=>linked(p,render(p))).join('')+'\n</p>';
const forkId = item=>'fork-'+item.repo.toLowerCase();
const catalog = ['<a href="./PROFILE.md#fork-catalog">'+picture('forks',
  'Fork catalog · '+forks.length+' picks. Open project ideas and upstream links.')+'</a>'];
const notes = ['## Fork catalog',
  'I keep these forks for future projects. Each name opens my copy. The upstream link leads to the original project.',
  [...groups.map(g=>'['+g.title+'](#'+g.title.toLowerCase().replaceAll(' ','-')+')'),
    '[All public forks](./REPOSITORIES.md#forks)'].join(' · ')];
for(const [index,group] of groups.entries()) {
  const id='forks-'+group.id;
  for(const small of [false,true])
    files.set(root+id+(small?'-small':'')+'.svg',forkSection(group.title,index,groups.length,small));
  catalog.push(picture(id,group.title));
  notes.push('### '+group.title);
  for(const item of group.items){
    files.set(root+forkId(item)+'.svg',forkCard(item));
    notes.push('**['+item.name+']('+gh+item.repo+')** · [Upstream · '+item.upstream.split('/')[0]+'](https://github.com/'+item.upstream+')\n\n'+
      item.use+'\n\n**Project idea** · '+item.idea);
  }
  for(let i=0;i<group.items.length;i+=2)
    catalog.push(pair(group.items.slice(i,i+2),p=>picture(forkId(p),p.name+' — '+p.use+' Open fork.','420')));
}
const {best,active}=runs(d);
const languages = Object.entries(d.languages).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', ');
const statsAlt=d.count+' public non-fork repositories on '+d.asOf+'. Primary language counts: '+languages+'.';
const calendarAlt=d.start+' to '+d.end+' · '+d.total+' contributions on '+active+' days. Longest streak within this calendar: '+best+' days.';
const details=projects.map(p=>{
  const extra=p.id==='uma'?' · [Latest release]('+release+')':'';
  const body=p.id!=='roomi'?p.description:p.description.replace('Listen Along','[Listen Along]('+listen+')');
  return '### ['+p.name+']('+gh+p.repo+')'+extra+'\n\n'+body+'\n\n'+p.stack.map(s=>'`'+s+'`').join(' ');
}).join('\n\n');
const extras=[['uma','the Uma release'],['roomi','Listen Along commit']].filter(([id])=>projects.some(p=>p.id===id)).map(([,label])=>label);
const md=[
  '<!-- Edit scripts/projects.json, scripts/forks.json and scripts/build.mjs, then run node scripts/build.mjs -->',
  picture('hero',identity), buttons,
  picture('about',bio.map(([k,v])=>k+' — '+v).join(' ')),
  picture('stack',stackAlt),
  picture('stats',statsAlt), picture('contributions',calendarAlt),
  picture('projects','Selected projects. Each card opens its repository.'),
  linked(projects[0],picture('uma',alt(projects[0]))),
  pair(projects.slice(1,3)), pair(projects.slice(3,5)),
  ...catalog,
  '<a href="./PROFILE.md">'+picture('footer','Text version and project links'+(extras.length?', including '+extras.join(' and '):''))+'</a>'
].map(block=>block.startsWith('<picture>') || block.startsWith('<a href=') ?
  '<p align="center">\n'+block+'\n</p>' : block).join('\n\n')+'\n';
const plain=[
  '# Arnab Mandal',
  'I study Computer Science and Engineering at **Academy of Technology**. I like building software people can use together, from planning a walk through Kolkata to listening to the same song miles apart.',
  contact, stackAlt, '## Selected projects',details,
  ...notes,
  '## GitHub activity',
  statsAlt+'\n\n'+calendarAlt+'\n\n[Repository directory](./REPOSITORIES.md) · [GitHub contributions](https://github.com/Arnab-apk#year-list-container)',
  '[Back to the profile](https://github.com/Arnab-apk)'
].join('\n\n')+'\n';

assert.equal(d.levels.length,(Date.parse(d.end)-Date.parse(d.start))/86400000+1);
assert(/^[0-4]+$/.test(d.levels) && active<=d.total);
assert.equal(Object.values(d.quarters).reduce((a,b)=>a+b,0),d.count);
assert(Object.values(d.languages).reduce((a,b)=>a+b,0)<=d.count);
assert.equal(projects.length,5);
assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
for (const small of [false,true]) {
  const suffix = small?'-small':'';
  for(const [name,body] of Object.entries({
    about:about(small),stack:stack(small),stats:stats(d,small),contributions:contributions(d,small),
    projects:projectHeading(small),uma:card(projects[0],!small),forks:forkHeading(forks.length,small),footer:footer(small)
  })) files.set(root+name+suffix+'.svg',body);
  const png=readFileSync(root+'hero'+suffix+'.png');
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),small?840:1760);
  files.set(root+'hero'+suffix+'.svg',hero(png,small,identity));
}
for(const [index,p] of projects.entries()) if(index) files.set(root+p.id+'.svg',card(p,false,index));
for(const id of animated) {
  for(const suffix of wide.has(id)?['','-small']:['']){
    const key=root+id+suffix+'.svg';
    const art=files.get(key);
    files.set(root+id+'-motion'+suffix+'.svg',art);
    files.set(key,art.replace(/<style>[\s\S]*?<\/style>/g,'').replace(/ style="animation-delay:[^"]*"/g,''));
  }
}
for(const [_,src] of md.matchAll(/(?:src|srcset)="\.\/([^"]+)"/g))
  assert(files.has(src)||src.endsWith('.png'),src);
for(const svg of files.values()) {
  const markup=svg.replace(/xlink:href="(?:data:image\/png;base64,[A-Za-z0-9+/=]+|#frame|#active)"/g,'');
  assert(!/<script|foreignObject|href=|@import|url\(|\son\w+=/i.test(markup) && !/NaN|undefined/.test(markup));
  if(markup.includes('<style>')) assert(markup.includes('prefers-reduced-motion: no-preference'));
}
files.set(snapshot,JSON.stringify(d,null,2)+'\n');
files.set('README.md',md);
files.set('PROFILE.md',plain);
mkdirSync(root,{recursive:true});
for(const [file,body] of files) {
  if(process.argv.includes('--check')) assert(read(file)===body,'Out of date: '+file);
  else writeFileSync(file,body);
}
console.log(process.argv.includes('--check')?'Verified':'Built',files.size,'files and checked both header PNGs.');
console.log(calendarAlt);
