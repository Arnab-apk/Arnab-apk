import test from 'node:test';
import assert from 'node:assert/strict';
import {calendar,summarize} from './data.mjs';
import {runs} from './charts.mjs';
import {readFileSync} from 'node:fs';

test('public repositories only, excluding forks and retaining unclassified repos',()=>{
  const repo={owner:{login:'Arnab-apk'},private:false,fork:false,created_at:'2026-08-30T00:00:00Z',language:'Dart'};
  const result=summarize([{}, {fork:true}, {private:true}, {language:null}].map((extra,id)=>({...repo,id,...extra})));
  assert.deepEqual(result,{count:2,quarters:{'2026-Q3':2},languages:{Dart:1}});
});
test('calendar order, tooltips and public headline must agree',()=>{
  const sample=Array.from({length:365},(_,i)=>{
    const date=new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10);
    return '<td id="day-'+i+'" data-date="'+date+'" data-level="'+(i%2)+'"></td>'+
      '<tool-tip for="day-'+i+'">'+(i%2?'1 contribution':'No contributions')+' on '+date+'</tool-tip>';
  }).reverse().join('');
  const html='<h2 id="js-contribution-activity-description">182 contributions in the last year</h2>'+sample;
  const d=calendar(html);
  assert.equal(d.start,'2025-01-01');
  assert.equal(d.end,'2025-12-31');
  assert.equal(d.total,182);
  assert.throws(()=>calendar(html.replace('182 contributions','180 contributions')));
  assert.throws(()=>calendar(html.replace('day-1"','missing"')));
  assert.throws(()=>calendar(''));
});
test('streaks are bounded by the displayed window, including ties and the last day',()=>{
  assert.deepEqual(runs({levels:'02100340'}),{best:2,last:2,active:4});
  assert.deepEqual(runs({levels:'010324'}),{best:3,last:5,active:4});
  assert.deepEqual(runs({levels:'000'}),{best:0,last:-1,active:0});
});
test('contact links and all repositories have visible links and text equivalents',()=>{
  const md=readFileSync('README.md','utf8');
  const plain=readFileSync('PROFILE.md','utf8');
  const projects=JSON.parse(readFileSync('scripts/projects.json','utf8'));
  for(const p of projects){
    const url='https://github.com/Arnab-apk/'+p.repo;
    assert(md.includes('href="'+url+'"'));
    assert(plain.includes('['+p.name+']('+url+')'));
  }
  for(const label of ['Portfolio','LinkedIn','Email']){
    const url=plain.split('['+label+'](')[1].split(')')[0];
    assert(md.includes('href="'+url+'"') && md.includes('alt="'+label+'"'));
  }
  assert(plain.includes('/releases/latest)') && plain.includes('/Roomi/commit/'));
  assert(md.includes('href="./PROFILE.md"'));
  assert.doesNotMatch(md,/<details>|\]\(https?:|&nbsp;/);
  assert.equal((md.match(/<img [^>]*alt="[^"]+"/g)||[]).length,15);
});
test('every logo has a label in both layouts and in the text version',()=>{
  const tools=JSON.parse(readFileSync('scripts/stack.json','utf8'));
  const md=readFileSync('PROFILE.md','utf8');
  assert.equal(new Set(tools.map(t=>t.slug)).size,tools.length);
  for(const suffix of ['','-small']){
    const svg=readFileSync('assets/grid/stack'+suffix+'.svg','utf8');
    for(const t of tools){
      assert(svg.includes('>'+t.name+'</text>') && svg.includes('d="'+t.path+'"'));
      assert(md.includes(t.name));
    }
  }
});
test('motion opts in and the header has a PNG fallback',()=>{
  const md=readFileSync('README.md','utf8');
  const ids=[...md.matchAll(/no-preference\)" srcset="\.\/assets\/grid\/([^"]+)\.svg"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,20);
  for(const id of ids){
    const svg=readFileSync('assets/grid/'+id+'.svg','utf8');
    assert(svg.includes('@media (prefers-reduced-motion: no-preference)') && svg.includes('@keyframes'),id);
    assert.doesNotMatch(svg,/<script|<foreignObject|@import|url\(|href="https?:/i);
    const fallback=id.startsWith('hero')?id+'.png':id.replace('-motion','')+'.svg';
    assert(md.includes('/'+fallback));
    assert(md.includes('no-preference)" srcset="./assets/grid/'+id+'.svg"'));
    if(fallback.endsWith('.svg')) assert(!readFileSync('assets/grid/'+fallback,'utf8').includes('@keyframes'));
  }
});
test('the name, portrait and chart sequences match the data and static art',()=>{
  const art=id=>readFileSync('assets/grid/'+id+'.svg','utf8');
  const d=JSON.parse(readFileSync('scripts/snapshot.json','utf8'));
  for(const suffix of ['','-small']){
    const hero=art('hero'+suffix);
    assert.equal((hero.match(/class="scramble"/g)||[]).length,73);
    assert((hero.match(/class="shutter"/g)||[]).length>=36);
    assert.equal((art('contributions-motion'+suffix).match(/class="tile"/g)||[]).length,d.levels.length);
    assert.equal((art('stats-motion'+suffix).match(/class="tile"/g)||[]).length,100);
  }
});
