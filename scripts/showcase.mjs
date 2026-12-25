// Finds a new finished project and gives it the place of the oldest card.
// node scripts/showcase.mjs --dry prints the decision and changes nothing.
import assert from 'node:assert/strict';
import {appendFileSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {room,wrap} from './cards.mjs';
import {category} from './catalog.mjs';

const owner='Arnab-apk';
export const passMark=3;
const colors={Python:'#4a91cd','Jupyter Notebook':'#4a91cd',TypeScript:'#4788cb',JavaScript:'#f1e05a',HTML:'#e34c26',Dart:'#46bdfa',Kotlin:'#a97bff',
  Java:'#b07219',Go:'#00add8',Rust:'#dea584',C:'#8a9199','C++':'#f34b7d','C#':'#3fa34d',Shell:'#89e051',ShaderLab:'#7f8fa6',Swift:'#f05138'};
const libraries={
  next:'Next.js',react:'React','react-native':'React Native',vue:'Vue',svelte:'Svelte',electron:'Electron',express:'Express','socket.io':'Socket.IO',three:'Three.js',
  firebase:'Firebase',firebase_core:'Firebase','@supabase/supabase-js':'Supabase',supabase_flutter:'Supabase','@google/genai':'Gemini API','@google/generative-ai':'Gemini API',
  openai:'OpenAI API','@anthropic-ai/sdk':'Claude API',anthropic:'Claude API',flutter:'Flutter',fastapi:'FastAPI',flask:'Flask',django:'Django',streamlit:'Streamlit',
  langgraph:'LangGraph',langchain:'LangChain',crewai:'CrewAI',torch:'PyTorch',tensorflow:'TensorFlow','opencv-python':'OpenCV','python-telegram-bot':'Telegram',ollama:'Ollama'
};
const reserved=/^(?:hero|about|stack|stats|contributions|projects|forks|footer|portfolio|linkedin|email|uma|fork-.*|forks-.*)$/;
const vendored=/(?:^|\/)(?:node_modules|dist|build|vendor|\.venv|venv)\//;
const manifests=/(?:^|\/)(?:package\.json|requirements\.txt|pyproject\.toml|pubspec\.yaml)$/;

export const cardId=name=>{
  const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return reserved.test(id)||!id?'project-'+id:id;
};

export function clean(text) {
  return text.replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1')
    .replace(/<[^>]+>/g,' ').replace(/&\w+;/g,' ').replace(/[*`<>\[\]]/g,'').replace(/(^|\s)_+|_+(?=\s|$)/g,'$1')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu,'').replace(/\s+([.,;:!?])/g,'$1').replace(/\s+/g,' ').trim();
}
const prose=readme=>readme.replaceAll('\r\n','\n').replace(/<!--[\s\S]*?-->/g,'').replace(/```[\s\S]*?(?:```|$)/g,'');

// Whole sentences only. A cut-off line would look broken on the card.
export function pitch(about,readme,lines) {
  const blocks=prose(readme).split(/\n\s*\n/).filter(b=>!/^\s*(?:[#>|]|[-*+] |\d+\. |<h\d|<table)/i.test(b) && (b.match(/\]\(/g)||[]).length<3);
  for(const source of [about||'',...blocks]) {
    let text='';
    for(const sentence of clean(source).split(/(?<=[.!?])\s+/)) {
      const next=(text+' '+sentence).trim(), rows=wrap(next,41);
      if(rows.length>lines || rows.some(r=>r.length>41)) break;
      text=next;
    }
    if(text.length>=40) return /[.!?]$/.test(text)?text:text+'.';
  }
  return '';
}

export function title(repo,readme) {
  const text=prose(readme);
  const heading=text.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>|^#\s+(.+)$/im);
  const name=heading?clean(heading[1]??heading[2]).split(/:\s| [-–—·|] /)[0].trim():'';
  if(name && name.length<=24) return name;
  const plain=repo.replace(/[-_]+/g,' ').trim().slice(0,24).trim();
  return plain[0].toUpperCase()+plain.slice(1);
}

export function stackOf(language,files) {
  const names=new Set();
  for(const [file,body] of Object.entries(files)) {
    if(file.endsWith('package.json')) {
      try {
        const data=JSON.parse(body);
        for(const k of Object.keys({...data.dependencies,...data.devDependencies})) names.add(k);
        names.add('package.json');
      } catch {}
    } else for(const [,k] of body.matchAll(/^\s*["']?([A-Za-z][\w.-]*)/gm)) names.add(k.toLowerCase());
  }
  if(names.has('next')||names.has('react-native')) names.delete('react');
  const found=[...new Set(Object.keys(libraries).filter(k=>names.has(k)).map(k=>libraries[k]))];
  if(!found.length && names.has('package.json') && /Script$/.test(language||'')) found.push('Node.js');
  const all=[language,...found].filter(Boolean).slice(0,3);
  while(all.join(' · ').length>40) all.pop();
  return all;
}

export function grade({readme='',files=[],commits=0,released=false,live=false}) {
  const own=files.filter(f=>!vendored.test(f));
  const has=re=>own.some(f=>re.test(f));
  const needs={
    'README of 1,500 characters or more':readme.length>=1500,
    '5 or more code files':own.filter(f=>/\.(?:[cm]?[jt]sx?|py|dart|kt|java|go|rs|c|cc|cpp|h|cs|sh|html|ipynb|vue|svelte|php|rb|swift|shader)$/i.test(f)).length>=5,
    '5 or more commits by you':commits>=5,
    'no .env file in the repo':!has(/(?:^|\/)\.env(?:\.(?:local|dev|development|prod|production))?$/i)
  };
  const signs={
    'full README':readme.length>=5000,
    'picture or demo':/!\[(?![^\]]*\]\(https:\/\/img\.shields\.io)|<img\b(?![^>]*img\.shields\.io)|<video\b/i.test(readme),
    'tests':has(/(?:^|\/)(?:tests?|__tests__)\/|[._-](?:test|spec)\.[a-z]+$|(?:^|\/)test_[^/]+\.py$/i),
    'automatic checks':has(/^\.github\/workflows\//),
    'licence':has(/^licen[sc]e(?:\.\w+)?$/i),
    'release':released,'live link':live,'25 or more commits':commits>=25
  };
  const missing=Object.keys(needs).filter(k=>!needs[k]), score=Object.values(signs).filter(Boolean).length;
  return {ok:!missing.length && score>=passMark,score,missing,absent:Object.keys(signs).filter(k=>!signs[k])};
}

// Why a repo isn't looked at. Empty means it is a candidate.
export function skip(r,projects,state) {
  if(r.private) return 'private';
  if(r.fork) return 'fork';
  if(r.archived) return 'archived';
  if(r.name===owner) return 'profile';
  if(projects.some(p=>p.repo===r.name)) return 'already shown';
  if(state.past.some(p=>p.repo===r.name)) return 'shown before';
  if((r.topics||[]).includes('no-showcase')) return 'no-showcase topic';
  if(r.created_at.slice(0,10)<state.since) return 'made before '+state.since;
  const group=category({name:r.name,isFork:false,primaryLanguage:{name:r.language}});
  return ['Courses and practice','Experiments'].includes(group)?group.toLowerCase():'';
}

// Place 0 is the wide Uma card and never changes by itself.
export function oldest(projects,repos) {
  const when=p=>repos.find(r=>r.name===p.repo)?.pushed_at||'';
  let pick=-1;
  projects.forEach((p,i)=>{if(i && !p.keep && (pick<0 || when(p)<when(projects[pick]))) pick=i;});
  return pick;
}

export function swap(projects,state,index,fresh,date) {
  const {left,...entry}=fresh;
  return {projects:projects.map((p,i)=>i===index?entry:p),
    state:{...state,past:[...state.past.filter(p=>p.repo!==entry.repo),{...projects[index],left:date}]}};
}

const base='https://api.github.com/';
async function get(url,accept='application/vnd.github+json') {
  const headers={'User-Agent':owner+'-profile',Accept:accept};
  if(process.env.GITHUB_TOKEN) headers.Authorization='Bearer '+process.env.GITHUB_TOKEN;
  const res=await fetch(base+url,{headers,signal:AbortSignal.timeout(25000)});
  if([404,409].includes(res.status)) return null; // No README, no release or no commits yet.
  if(!res.ok) throw Error(url+' returned HTTP '+res.status);
  return res;
}
async function inspect(r) {
  const at='repos/'+owner+'/'+r.name+'/', raw='application/vnd.github.raw+json';
  const [readme,tree,commits,releases]=await Promise.all([get(at+'readme',raw),
    get(at+'git/trees/'+encodeURIComponent(r.default_branch)+'?recursive=1'),get(at+'commits?per_page=1&author='+owner),get(at+'releases?per_page=1')]);
  const files=((await tree?.json())?.tree||[]).filter(f=>f.type==='blob').map(f=>f.path);
  const listed=await commits?.json()||[];
  const config=files.filter(f=>manifests.test(f)&&!vendored.test(f)).sort((a,b)=>a.split('/').length-b.split('/').length).slice(0,4);
  const bodies=await Promise.all(config.map(async f=>[f,await (await get(at+'contents/'+f.split('/').map(encodeURIComponent).join('/'),raw))?.text()||'']));
  return {readme:await readme?.text()||'',files,config:Object.fromEntries(bodies),
    commits:Number(commits?.headers.get('link')?.match(/[?&]page=(\d+)>; rel="last"/)?.[1]||listed.length),
    released:!!(await releases?.json())?.length,live:/^https?:\/\//.test(r.homepage||'')};
}
function compose(r,facts,state,index) {
  const own=state.cards[r.name]||{};
  return {id:cardId(r.name),name:own.name||title(r.name,facts.readme),repo:r.name,stack:own.stack||stackOf(r.language,facts.config),
    color:own.color||colors[r.language]||'#41d95a',description:own.description||pitch(r.description,facts.readme,room(index))};
}

async function main() {
  const dry=process.argv.includes('--dry');
  const load=f=>JSON.parse(readFileSync(f,'utf8'));
  const save=(f,v)=>writeFileSync(f,JSON.stringify(v,null,2).replace(/\[\n\s+("[^\]]*")\n\s+\]/g,(_,v)=>'['+v.replace(/\n\s+/g,' ')+']')+'\n');
  const projects=load('scripts/projects.json'), state=load('scripts/showcase.json');
  const want=(process.env.SHOW_REPO||'').trim(), away=(process.env.HIDE_REPO||'').trim();
  const find=name=>{
    const r=repos.find(r=>r.name.toLowerCase()===name.toLowerCase());
    assert(r,'No public repository called '+name);
    return r;
  };
  const repos=[];
  for(let page=1;;page++) {
    const list=await (await get('users/'+owner+'/repos?type=owner&per_page=100&page='+page)).json();
    repos.push(...list);
    if(list.length<100) break;
    assert(page<50,'Pagination limit reached');
  }
  for(const r of repos) assert(/^[A-Za-z0-9._-]+$/.test(r.name) && r.owner.login===owner);

  const index=away?projects.findIndex(p=>p.repo===find(away).name):oldest(projects,repos);
  assert(!away||index>0,away+' is not one of the four smaller cards');
  const notes=[], ready=[];
  if(index<0) notes.push('Every card is marked keep, so nothing can change.');
  else if(want) {
    const r=find(want);
    assert(!r.fork && r.name!==owner,'Choose one of your own projects');
    assert(!projects.some(p=>p.repo===r.name),r.name+' is already on the profile');
    const saved=state.past.find(p=>p.repo===r.name);
    const card=saved&&wrap(saved.description,41).length<=room(index)?saved:compose(r,await inspect(r),state,index);
    assert(card.description,'Add an About line to '+r.name+' first. Two short sentences fit best.');
    ready.push({card,score:0,created:r.created_at});
  } else for(const r of repos.filter(r=>!skip(r,projects,state))) {
    const facts=await inspect(r), result=grade(facts), card=compose(r,facts,state,index);
    if(!card.description) result.missing.push('an About line that fits the card');
    const ok=result.ok && card.description;
    notes.push('**'+r.name+'** · '+result.score+' of 8 signs · '+(ok?'ready':result.missing.length?'needs '+result.missing.join(', '):
      'needs '+(passMark-result.score)+' more of '+result.absent.join(', ')));
    if(ok) ready.push({card,score:result.score,created:r.created_at});
  }
  ready.sort((a,b)=>b.score-a.score||b.created.localeCompare(a.created));
  const pick=ready[0]?.card, gone=projects[index];
  const headline=pick?'Show '+pick.name+' in place of '+gone.name:'No new project to show';
  console.log(headline+'\n'+notes.join('\n')+(pick?'\n'+JSON.stringify(pick,null,2):''));
  if(process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## '+headline+'\n\n'+(notes.join('\n\n')||'No new repositories to check.')+'\n');
  if(!pick||dry) return;
  const next=swap(projects,state,index,pick,new Date().toISOString().slice(0,10));
  save('scripts/projects.json',next.projects);
  save('scripts/showcase.json',next.state);
  for(const end of ['','-motion']) rmSync('assets/grid/'+gone.id+end+'.svg',{force:true});
  if(process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT,'headline='+headline.replace(/[\r\n]/g,' ')+'\n');
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) await main();
