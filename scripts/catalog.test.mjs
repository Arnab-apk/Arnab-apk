import test from 'node:test';
import assert from 'node:assert/strict';
import {category,directory,review,validate} from './catalog.mjs';
const zero={totalCount:0};
const r={name:'sample',owner:{login:'Arnab-apk'},visibility:'PUBLIC',isEmpty:true,heads:zero,tags:zero,issues:zero,pullRequests:zero,releases:zero,stargazerCount:0,forkCount:0};
test('exclude protected or incomplete entries from empty queue',()=>{
  assert.deepEqual(review([r,...[{isFork:true},{isTemplate:true},{isArchived:true},{heads:null},{name:'Arnab-apk'},{issues:{totalCount:1}},{isEmpty:false}].map(o=>({...r,...o}))]).empty,[r]);
});
test('only matching Git trees count',()=>{
  const entry=(name,oid)=>({...r,name,isEmpty:false,defaultBranchRef:{target:{tree:{oid}}}});
  const a=entry('test','a'), b=entry('other','a'), c=entry('third','b');
  assert.deepEqual(review([a,b,c]).matches,[[a,b]]);
  assert.equal(category(a),'Experiments');
  assert.equal(review([a]).empty.length,0);
});
test('reject private output and partial inventories',()=>{
  assert.throws(()=>directory([{...r,visibility:'PRIVATE'}]));
  assert.throws(()=>validate([{data:{user:{repositories:{nodes:[r],totalCount:2}}}}]));
});
