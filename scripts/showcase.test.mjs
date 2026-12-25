import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clean,pitch,title,stackOf,grade,skip,oldest,swap,cardId} from './showcase.mjs';
import {card,room} from './cards.mjs';

const full={readme:'![demo](a.gif)\n'+'word '.repeat(1200),files:['src/a.ts','src/b.ts','src/c.ts','src/d.ts','src/e.ts','tests/a.test.ts','LICENSE','.github/workflows/ci.yml'],commits:30,released:true,live:true};
const repo={name:'New-App',private:false,fork:false,archived:false,topics:[],created_at:'2026-12-24T00:00:00Z',pushed_at:'2026-12-25T00:00:00Z',size:90};
const state={since:'2026-12-23',cards:{},past:[]};
const slots=['Main','A','B','C','D'].map(n=>({id:n.toLowerCase(),name:n,repo:n,stack:['Python'],color:'#4a91cd',description:'I made '+n+'.'}));
const pushed={Main:'2020-01-01',A:'2026-05-01',B:'2026-02-01',C:'2026-03-01',D:'2026-09-01'};
const repos=Object.entries(pushed).map(([name,date])=>({...repo,name,pushed_at:date+'T00:00:00Z'}));

test('a finished project passes and a practice repo does not',()=>{
  assert.equal(grade(full).ok,true);
  assert.equal(grade({readme:'hi',files:['a.py'],commits:1}).ok,false);
  // Enough basics, but only one sign of a finished project.
  assert.equal(grade({readme:'word '.repeat(400),files:full.files.slice(0,5),commits:30}).ok,false);
});
test('a committed .env file blocks a repo however good it is',()=>{
  assert.equal(grade({...full,files:[...full.files,'app/.env']}).ok,false);
  assert.equal(grade({...full,files:[...full.files,'app/.env.example']}).ok,true);
});
test('bundled libraries do not count as code or tests',()=>{
  const files=Array.from({length:40},(_,i)=>'node_modules/x/test/'+i+'.js');
  assert.equal(grade({...full,files}).ok,false);
});
test('old, forked, private, blocked, practice, shown and past repos are skipped',()=>{
  assert.equal(skip(repo,slots,state),'');
  for(const extra of [{fork:true},{private:true},{archived:true},{topics:['no-showcase']},{created_at:'2026-12-01T00:00:00Z'},
    {name:'A'},{name:'Arnab-apk'},{name:'ML-course'},{name:'hack_test'}])
    assert.notEqual(skip({...repo,...extra},slots,state),'',JSON.stringify(extra));
  assert.notEqual(skip(repo,slots,{...state,past:[{repo:'New-App'}]}),'');
});
test('the least recently updated card leaves, never the main one or a kept one',()=>{
  assert.equal(oldest(slots,repos),2);
  assert.equal(oldest(slots.map(p=>p.repo==='B'?{...p,keep:true}:p),repos),3);
  assert.equal(oldest(slots,repos.filter(r=>r.name!=='D')),4,'a deleted repo goes first');
  assert.equal(oldest(slots.map(p=>({...p,keep:true})),repos),-1);
});
test('the new card takes the same place and the old one is saved word for word',()=>{
  const fresh={id:'new-app',name:'New App',repo:'New-App',stack:['TypeScript'],color:'#4788cb',description:'It works.'};
  const out=swap(slots,state,2,fresh,'2026-12-25');
  assert.deepEqual(out.projects.map(p=>p.repo),['Main','A','New-App','C','D']);
  assert.deepEqual(out.state.past,[{...slots[2],left:'2026-12-25'}]);
  assert.equal(slots[2].repo,'B','input is untouched');
  // Bringing B back restores its own words and frees it from the past list.
  const back=swap(out.projects,out.state,2,out.state.past[0],'2026-12-26');
  assert.deepEqual(back.projects,slots);
  assert.deepEqual(back.state.past.map(p=>p.repo),['New-App']);
});
test('card text comes from the About line, then the README, and must fit',()=>{
  const readme='<h1 align="center">Crew</h1>\n\n[![x](y)](z)\n\n[A](#a) · [B](#b) · [C](#c)\n\nIt reads **your** notes and builds [a quiz](u) from them. '+'More words here. '.repeat(30);
  assert.equal(pitch('Turn lecture notes into quizzes with a small local model 🚀','',3),'Turn lecture notes into quizzes with a small local model.');
  assert(pitch('',readme,3).startsWith('It reads your notes and builds a quiz from them.'));
  assert.equal(pitch('demo','',3),'');
  assert.equal(pitch('','x'.repeat(200),3),'');
  for(const text of [pitch('',readme,3),pitch('',readme,6)]) assert.doesNotMatch(text,/[<>\[\]*`]/);
});
test('names come from the README heading, then the repo name',()=>{
  assert.equal(title('Daybook-Codex','<h1 align="center">CrewDraft</h1>'),'CrewDraft');
  assert.equal(title('pulse_heal','# <img src="x">\ntext'),'Pulse heal');
  assert.equal(title('x','# Notes: a very long name that goes on and on'),'Notes');
  assert.equal(title('x','```bash\n# install\n```\n'),'X');
});
test('the stack line names the language and what the project depends on',()=>{
  assert.deepEqual(stackOf('TypeScript',{'package.json':'{"dependencies":{"next":"1","react":"1","socket.io":"1"}}'}),['TypeScript','Next.js','Socket.IO']);
  assert.deepEqual(stackOf('Python',{'requirements.txt':'fastapi==1\nstreamlit>=2\nrequests'}),['Python','FastAPI','Streamlit']);
  assert.deepEqual(stackOf('JavaScript',{'package.json':'{"bin":{"a":"b"}}'}),['JavaScript','Node.js']);
  assert.deepEqual(stackOf('Python',{'package.json':'not json'}),['Python']);
});
test('any project draws in any slot, with a pattern of its own',()=>{
  const draw=(repo,i)=>card({id:cardId(repo),name:'N',repo,stack:['Go'],color:'#fff',description:'Short text for finance and maintenance.'},false,i);
  assert.match(draw('one',1),/height="224"/);
  assert.match(draw('one',4),/height="171"/);
  assert.notEqual(draw('one',3),draw('two',3));
  assert.equal(draw('one',3),draw('one',3));
  assert(room(1)>room(3));
});
test('card ids cannot overwrite the other panels',()=>{
  for(const name of ['about','hero','email','uma','forks-models','fork-n8n','stack']) assert.equal(cardId(name),'project-'+name);
  assert.equal(cardId('Daybook-Codex'),'daybook-codex');
});
test('the live list has five cards and no repo in both lists',()=>{
  const live=JSON.parse(readFileSync('scripts/projects.json','utf8'));
  const {past}=JSON.parse(readFileSync('scripts/showcase.json','utf8'));
  assert.equal(live.length,5);
  assert(!past.some(p=>live.some(q=>q.repo===p.repo)));
});
