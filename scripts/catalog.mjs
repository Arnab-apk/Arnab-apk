import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {appendFileSync,writeFileSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const owner='Arnab-apk';
const featured=JSON.parse(readFileSync(new URL('./projects.json',import.meta.url),'utf8')).map(p=>p.repo);
const {past}=JSON.parse(readFileSync(new URL('./showcase.json',import.meta.url),'utf8'));
const collections={
  'Selected projects': featured,
  'Earlier projects': past.map(p=>p.repo),
  'Apps and websites': ['Awaken_Trainer','Dukaan_Digital','myportfolio','student-record-management-system','Trading-bot'],
  'Developer tools': ['edith','hackstack','pulseheal','claude_codex_setup','Skippy_harness'],
  'AI and data': ['Ascension','Deepfake_Dec','Gen_AI','Langchain_Streamlit_Name_Generator_App','Python-AI-Projects','Open_CV_-BTA-','Agentic_Development'],
  '3D and AR': ['Ascension_vibrant','Gentech_Thales_Prototype'],
  'Courses and practice': ['100-days-Python-Course','100_Days_Of_ML','5-DayGoogleKaggleWS','AppDev-Flutter','CollegeCoding-C','college_python','DAA','DSA_Aurafarming','DSA_final','Data_Visualization','first-follow-ll1-calculator','Langchain_Basics2Advance','Machine_Learning_Python-R','Numpy_Basics','Pandas_College_Assignment','python_linux'],
  'Experiments': ['Coffee_Machine','Console_games-PYTHON-','Turtle_designing'],
  'Profile': [owner]
};

export function category(r){
  if(r.isArchived) return 'Archive';
  if(r.isFork) return 'Forks';
  if(r.isEmpty) return 'Empty repositories';
  for(const [label,names] of Object.entries(collections)) if(names.includes(r.name)) return label;
  if(/^(?:hack[_-]?)?test\d*$/i.test(r.name)) return 'Experiments';
  if(/(?:^|[_-])(lab|course|learning|assignment|practice|tutorial)(?:$|[_-])/i.test(r.name)) return 'Courses and practice';
  if(/(?:portfolio|frontend|website|mobile|flutter)/i.test(r.name)) return 'Apps and websites';
  if(/(?:agent|harness|cli|automation|engine)/i.test(r.name)) return 'Developer tools';
  if(/(?:llm|langchain|pytorch|machine.learning)/i.test(r.name)||r.primaryLanguage?.name==='Jupyter Notebook') return 'AI and data';
  return 'Other projects';
}

export function validate(pages,all=false){
  assert(pages.length,'No inventory returned');
  const connections=pages.map(p=>{
    assert(!p.errors?.length,'Incomplete GitHub response');
    return p.data.user.repositories;
  });
  const rows=connections.flatMap(p=>p.nodes);
  assert(rows.length && connections.every((p,i)=>p.totalCount===rows.length && p.pageInfo.hasNextPage===(i<connections.length-1)),'Incomplete inventory');
  assert(new Set(rows.map(r=>r.name.toLowerCase())).size===rows.length,'Duplicate API page');
  for(const r of rows){
    assert(/^[A-Za-z0-9._-]+$/.test(r.name) && r.owner.login===owner);
    assert(r.visibility==='PUBLIC'||(all&&r.visibility==='PRIVATE'),'Unexpected visibility');
  }
  assert(rows.some(r=>r.name===owner && r.visibility==='PUBLIC'));
  return rows.sort((a,b)=>a.name.localeCompare(b.name,'en'));
}

export function inventory(all){
  const query=`query($endCursor:String) {
    user(login:"Arnab-apk") {
      repositories(first:50, after:$endCursor, ${all?'':'privacy:PUBLIC,'} ownerAffiliations:[OWNER], orderBy:{field:NAME,direction:ASC}) {
        totalCount pageInfo {hasNextPage endCursor}
        nodes {
          name owner {login} visibility isFork isArchived isEmpty isTemplate isDisabled
          primaryLanguage {name}
          defaultBranchRef {name target {...on Commit {oid tree {oid}}}}
          heads:refs(refPrefix:"refs/heads/") {totalCount}
          tags:refs(refPrefix:"refs/tags/") {totalCount}
          issues {totalCount} pullRequests {totalCount} releases {totalCount}
          stargazerCount forkCount
        }
      }
    }
  }`;
  const gh=args=>execFileSync('gh',args,{encoding:'utf8',timeout:180000,maxBuffer:32*1024*1024});
  if(all) assert.equal(gh(['api','user','--jq','.login']).trim(),owner,'Use the owner account');
  return validate(JSON.parse(gh(['api','graphql','--paginate','--slurp','-f','query='+query])),all);
}

export function review(rows){
  const trees=new Map(), empty=[], experiments=[], incomplete=[];
  for(const r of rows){
    if(r.isArchived || r.isDisabled || r.name===owner) continue;
    const sha=r.defaultBranchRef?.target?.tree?.oid;
    if(sha){
      if(!trees.has(sha)) trees.set(sha,[]);
      trees.get(sha).push(r);
    } else if(!r.isEmpty) incomplete.push(r);
    if(r.isFork || r.isTemplate || featured.includes(r.name)) continue;
    if(r.isEmpty && !r.defaultBranchRef && [r.heads,r.tags,r.issues,r.pullRequests,r.releases].every(v=>v?.totalCount===0)
      && r.stargazerCount===0 && r.forkCount===0) empty.push(r);
    if(sha && /^(?:hack[_-]?)?test\d*$/i.test(r.name)) experiments.push(r);
  }
  return {empty,experiments,incomplete,matches:[...trees.values()].filter(group=>group.length>1)};
}

const link=r=>'['+r.name.replaceAll('_','\\_')+'](https://github.com/'+owner+'/'+r.name+')';
export function report(rows){
  const {empty,experiments,incomplete,matches}=review(rows);
  const names=group=>group.map(link).join(', ')||'None';
  return ['## Review queue',
    '**Empty with no visible activity** · '+names(empty),
    '**Test names with actual code or files** · '+names(experiments),
    '**Missing tree information** · '+names(incomplete),
    '**Matching default-branch files**',
    matches.map(group=>'- '+names(group)).join('\n')||'None',
    'Matching files can have different histories, branches, settings or collaborators. Review before archiving.'].join('\n\n')+'\n';
}

export function directory(rows,all=false){
  if(!all) assert(rows.every(r=>r.visibility==='PUBLIC'),'Refusing to publish non-public data');
  const buckets=new Map();
  for(const r of rows){
    const key=category(r);
    if(!buckets.has(key)) buckets.set(key,[]);
    buckets.get(key).push(r);
  }
  const order=[...Object.keys(collections),'Other projects','Forks','Empty repositories','Archive'].filter(k=>buckets.has(k));
  assert.equal(order.length,buckets.size);
  const nav=order.map(k=>'['+k+' ('+buckets.get(k).length+')](#'+k.toLowerCase().replaceAll(' ','-')+')').join(' · ');
  const sections=order.map(k=>{
    const items=buckets.get(k);
    if(k==='Selected projects') items.sort((a,b)=>featured.indexOf(a.name)-featured.indexOf(b.name));
    return '## '+k+'\n\n'+items.map(r=>'- '+link(r)+(all?' · '+r.visibility.toLowerCase():'')+
      (r.primaryLanguage?' · '+r.primaryLanguage.name:'')).join('\n');
  });
  return [all?'# Local inventory · keep private':'# Repository directory',
    rows.length+(all?' owned':' public')+' repositories · [Arnab Mandal](https://github.com/'+owner+')',
    nav,...sections,all?report(rows):'[Back to profile](./PROFILE.md)'].join('\n\n')+'\n';
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const mode=process.argv[2];
  assert(process.argv.length===3 && ['--public','--all'].includes(mode),'Choose --public or --all');
  const all=mode==='--all';
  if(all) assert(!process.env.CI && !process.env.GITHUB_ACTIONS,'Run the private inventory locally only');
  const rows=inventory(all);
  if(all) {
    process.stdout.write(directory(rows,true));
  } else {
    writeFileSync('REPOSITORIES.md',directory(rows));
    if(process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,report(rows));
    console.log('Indexed',rows.length,'public repositories.');
  }
}
