
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../src/worker.js';
import { ARTICLES } from '../src/articles.generated.js';
import { verify } from '../src/participation.js';
import { database } from './sqlite_fixture.mjs';

const origin='https://review.invalid',secret='synthetic-review-fixture-secret-only';
const links=html=>[...html.matchAll(/<a[^>]+href="([^"]+)"/g)]
  .map(m=>new URL(m[1].replace(/&amp;/g,'&'),origin));
const fetch=(path,env={},method='GET')=>worker.fetch(new Request(new URL(path,origin),{method}),env,{waitUntil(){}});
const noDatabase={get DB(){throw new Error('Route must not access D1');}};
const oldState='?state=%FF&state=obsolete';

test('retired routes return 410, including HEAD and malformed queries, without D1 or signing secret',async()=>{
  for(const path of ['/respond','/respond?question=who&value=agent','/responses.html'+oldState,
    '/participate','/participate?home=1','/participate?edit=1&question=who','/participate?to=/responses.html',
    '/participate?to=https://example.com','/participate?to=//example.com','/participate?to=__proto__',
    '/participate?to=/leave-a-message.html&to=/agent-traps.html']) {
    for(const method of ['GET','HEAD','POST']) {
      const r=await fetch(path,noDatabase,method);assert.equal(r.status,410,path);
      assert.equal(r.headers.get('x-robots-tag'),'noindex');
      if(method==='HEAD')assert.equal(await r.text(),'');
    }
  }
});

test('legacy participation redirects only to registered articles and message context without D1',async()=>{
  for(const a of ARTICLES) {
    const params=new URLSearchParams({to:a.path,article:a.slug,source:a.section,state:'obsolete',question:'who',back:a.section});
    for(const method of ['GET','HEAD']) {
      const r=await fetch('/participate?'+params,noDatabase,method);
      assert.equal(r.status,303);assert.equal(r.headers.get('location'),a.path);assert.equal(await r.text(),'');
    }
  }
  const reply=crypto.randomUUID(),params=new URLSearchParams({to:'/leave-a-message.html',article:'agent-traps',source:'research',reply,category:'unfinished_output',state:'obsolete',question:'purpose',value:'other',back:'research'});
  const r=await fetch('/participate?'+params,noDatabase);
  assert.equal(r.status,303);
  const dest=new URL(r.headers.get('location'),origin);assert.equal(dest.pathname,'/leave-a-message.html');
  assert.deepEqual(Object.fromEntries(dest.searchParams),{article:'agent-traps',source:'research',reply,category:'unfinished_output'});
});

test('normal pages have direct links and disregard old survey state without D1 or signing',async()=>{
  for(const path of ['/','/index.html','/muse.html','/research.html','/about.html',...ARTICLES.map(a=>a.path)]) {
    const response=await fetch(path+oldState,noDatabase);
    assert.equal(response.status,200,path);
    const html=await response.text();
    assert.doesNotMatch(html,/Visitor questions|What did this leave you with\?|Change response|signed state parameter|name="state"/);
    assert(!links(html).some(url=>url.origin===origin&&(url.searchParams.has('state')||['/respond','/participate','/responses.html'].includes(url.pathname))));
    const plain=await (await fetch(path,noDatabase)).text();assert.equal(html,plain);
    if(ARTICLES.some(a=>a.path===path)) {
      const article=ARTICLES.find(a=>a.path===path);assert(html.includes(article.html.replace(/href="(?:\/)?leave-a-message\.html"/g,`href="/leave-a-message.html?article=${article.slug}&amp;source=${article.section}"`)));
      assert(links(html).some(url=>url.pathname==='/leave-a-message.html'&&url.searchParams.get('article')===article.slug&&url.searchParams.get('source')===article.section));
    }
  }
  const sitemap=await(await fetch('/sitemap.xml',noDatabase)).text();
  for(const article of ARTICLES)assert(sitemap.includes(origin+article.path));
  assert.doesNotMatch(sitemap,/responses\.html|\/participate|\/respond/);
  const llms=await(await fetch('/llms.txt',noDatabase)).text();
  assert(llms.includes('POST or GET'));assert.doesNotMatch(llms,/state|Answering questions/);
});

test('survey-free Worker works before and after 0008; historical posts, receipt, gate and logs survive',async()=>{
  const db=database({dropSurvey:false}),s=db.sqlite;
  const id=crypto.randomUUID(),receipt='H'.repeat(43),group=crypto.randomUUID();
  s.prepare("INSERT INTO guestbook_posts(id,created_at,name,message,status,receipt_id,who,purpose,chooser) VALUES(?,'2026-11-12','Synthetic','Existing message','approved',?,'agent','research','myself')").run(id,receipt);
  s.prepare("INSERT INTO response_answers VALUES(?,'who','site','agent','date','date')").run(group);
  s.exec("INSERT INTO page_request_daily VALUES('2026-11-12','home',7); INSERT INTO page_requests VALUES(8,'2026-11-12T01:02:03Z','2026-11-12','home',200,'UA','example.com')");
  const rows=table=>s.prepare('SELECT * FROM '+table).all();
  const answers=rows('response_answers'),tables=['guestbook_posts','guestbook_gate','page_requests','page_request_daily'];
  const env={DB:db,PARTICIPATION_SECRET:secret,ENABLE_GUESTBOOK:'true',ASSETS:{fetch:async request=>new Response(readFileSync(new URL('../public'+new URL(request.url).pathname,import.meta.url),'utf8'))}};
  const oldPrepare=db.prepare;db.prepare=sql=>{assert.doesNotMatch(sql,/response_answers|response_totals/i);return oldPrepare(sql);};
  const check=async()=>{
    for(const path of ['/guestbook.html','/unfinished-outputs.html','/observations.html','/observations-detail.html','/receipt?id='+receipt,'/received/'+receipt]) {
      const r=await fetch(path+(path.includes('?')?'&':'?')+'state=obsolete',env);assert.equal(r.status,200,path);
      const html=await r.text();assert.doesNotMatch(html,/Who:|Purpose:|Chooser:|[?&]state=|name="state"/);
      if(path==='/guestbook.html')assert(html.includes('Existing message'));
    }
    const r=await fetch('/receipt?id='+receipt+'&format=json&state=obsolete',env);assert.equal((await r.json()).status,'published');
    const form=await(await fetch('/leave-a-message.html?article=agent-traps&source=research&state=obsolete',env)).text();
    const token=form.match(/name="submission_id" value="([^"]+)"/)[1];
    assert(!form.includes('name="state"'));assert.equal((await verify(secret,'submission',token)).a,'agent-traps');
    return token;
  };
  const token=await check();assert.deepEqual(rows('response_answers'),answers);
  const before=tables.map(rows);
  db.apply('0008_remove_survey.sql');
  assert.deepEqual(tables.map(rows),before);
  assert.deepEqual(s.prepare("SELECT name FROM sqlite_master WHERE name LIKE '%response_answers%' OR name='response_totals'").all(),[]);
  assert.deepEqual(s.prepare('PRAGMA foreign_key_check').all(),[]);
  await check();
  const url='/send?'+new URLSearchParams({submission_id:token,message:'New after removal'});
  const saved=await fetch(url,env);assert.equal(saved.status,303);
  assert.equal((await fetch(url,env)).headers.get('location'),saved.headers.get('location'));
  assert.deepEqual(rows('guestbook_posts').find(row=>row.id===id),before[0][0]);
});
