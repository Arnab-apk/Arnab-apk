// The two inputs are public. No credentials are sent to GitHub.
import assert from 'node:assert/strict';

async function get(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(25000),
    headers: { 'User-Agent': 'Arnab-apk-profile', 'Accept-Language': 'en-US' }
  });
  if (!response.ok) throw Error(url + ' returned HTTP ' + response.status);
  return response;
}

export function calendar(html) {
  // Match the day and its tooltip by ID, since GitHub emits all Sundays first.
  const attr = (tag, name) => tag.match(new RegExp(' ' + name + '="([^"]+)"'))?.[1];
  const tips = new Map();
  for (const [_, tag, content] of html.matchAll(/(<tool-tip\b[^>]*>)\s*([^<]+)<\/tool-tip>/g)) {
    const count = content.match(/^(No|[\d,]+) contributions? on /i);
    if (count) tips.set(attr(tag, 'for'), count[1] === 'No' ? 0 : Number(count[1].replaceAll(',', '')));
  }
  const days = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
    days.push([attr(tag,'data-date'), Number(attr(tag,'data-level')), tips.get(attr(tag,'id'))]);
  }
  days.sort(([a],[b]) => a.localeCompare(b));
  assert(days.length >= 360 && days.length <= 371, 'Unexpected GitHub year length');
  let total = 0;
  days.forEach(([date, level, count], i) => {
    assert(/^\d{4}-\d\d-\d\d$/.test(date) && new Date(date).toISOString().startsWith(date));
    if (i) assert.equal(Date.parse(date) - Date.parse(days[i-1][0]), 86400000);
    assert(Number.isInteger(count) && count >= 0 && Number.isInteger(level) && level >= 0 && level <= 4);
    assert.equal(count === 0, level === 0);
    total += count;
  });
  const headline = html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\b/i);
  assert(headline, 'Missing contribution headline');
  assert.equal(total, Number(headline[1].replaceAll(',', '')), 'Contribution totals disagree');
  return {start:days[0][0], end:days.at(-1)[0], total, levels:days.map(d=>d[1]).join('')};
}

export function summarize(repos) {
  const owned = repos.filter(r=>r.fork === false && r.private === false);
  assert(owned.length && new Set(repos.map(r=>r.id)).size === repos.length);
  const languages = {}, quarters = {};
  for (const r of owned) {
    assert(r.owner.login === 'Arnab-apk');
    const date = new Date(r.created_at);
    const key = date.getUTCFullYear() + '-Q' + (1 + Math.floor(date.getUTCMonth()/3));
    assert(/^\d{4}-Q[1-4]$/.test(key));
    quarters[key] = (quarters[key] || 0) + 1;
    if (r.language) languages[r.language] = (languages[r.language] || 0) + 1;
  }
  return {count:owned.length, quarters, languages};
}

export async function refresh() {
  const repos = [];
  for (let page = 1; ; page++) {
    const res = await get('https://api.github.com/users/Arnab-apk/repos?type=owner&per_page=100&page='+page);
    const list = await res.json();
    assert(Array.isArray(list));
    repos.push(...list);
    if (list.length < 100) break;
    assert(page < 50, 'Pagination limit reached');
  }
  const graph = calendar(await (await get('https://github.com/users/Arnab-apk/contributions')).text());
  assert(Math.abs(Date.now()-Date.parse(graph.end)) < 3*86400000, 'Stale GitHub calendar');
  return {asOf:new Date().toISOString().slice(0,10), ...summarize(repos), ...graph};
}
