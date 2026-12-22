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
  const projects=JSON.parse(readFileSync('scripts/projects.json','utf8'));
  for(const p of projects){
    const url='https://github.com/Arnab-apk/'+p.repo;
    assert(md.includes('href="'+url+'"'));
    assert(md.includes('['+p.name+']('+url+')'));
  }
  assert(md.includes('[Portfolio](') && md.includes('[LinkedIn](') && md.includes('[Email](mailto:'));
  assert(md.includes('/releases/latest)') && md.includes('/Roomi/commit/'));
  assert.equal((md.match(/<img [^>]*alt="[^"]+"/g)||[]).length,10);
});
