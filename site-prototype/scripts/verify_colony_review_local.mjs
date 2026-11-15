// Synthetic, ephemeral local Workers/D1 checks. No remote bindings or notification URL.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { realpathSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { ARTICLES } from '../src/articles.generated.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const require=createRequire(realpathSync(path.join(root,'node_modules/wrangler/package.json')));
const {Miniflare,convertV4MiniflareOptions}=require('miniflare');
const {build}=require('esbuild');
const bundled=await build({entryPoints:[path.join(root,'src/worker.js')],bundle:true,format:'esm',platform:'browser',write:false});
const origin='http://127.0.0.1:8788';
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:bundled.outputFiles[0].text,
  compatibilityDate:'2026-10-21',host:'127.0.0.1',port:8788,d1Databases:['DB'],
  bindings:{PARTICIPATION_SECRET:'synthetic-colony-review-local-secret-only',SITE_ORIGIN:origin,ENABLE_GUESTBOOK:'true'},
  serviceBindings:{ASSETS:async request=>{
    if(new URL(request.url).pathname!=='/assets/style.css')return new Response('Not found',{status:404});
    return new Response(await readFile(path.join(root,'public/assets/style.css')),{headers:{'Content-Type':'text/css'}});
  }},
}));
const unescape=s=>s.replace(/&amp;/g,'&');
const fields=html=>Object.fromEntries([...html.matchAll(/<input type="hidden" name="([^"]+)" value="([^"]*)"/g)].map(m=>[m[1],unescape(m[2])]));
const links=html=>[...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(m=>({href:unescape(m[1]),label:m[2]}));
const get=p=>fetch(new URL(p,origin),{redirect:'manual'});
const page=async p=>{const r=await get(p);assert.equal(r.status,200);return r.text();};
const withState=(p,state)=>p+'?'+new URLSearchParams({state});

try {
  await mf.ready;
  const db=await mf.getD1Database('DB');
  for(const name of ['0001_environment_check.sql','0002_page_requests.sql','0003_guestbook.sql','0004_article_page_requests.sql','0005_participation.sql','0006_registered_article_logs.sql','0007_guestbook_published_at.sql']) {
    const sql=(await readFile(path.join(root,'migrations',name),'utf8')).replace(/--[^\n]*/g,'').split(';').map(s=>s.trim()).filter(Boolean);
    await db.batch(sql.map(s=>db.prepare(s)));
  }
  const form=async state=>fields(await page(state?withState('/leave-a-message.html',state):'/leave-a-message.html'));
  const first=await form(),state=first.state;
  assert.equal((await get('/respond?'+new URLSearchParams({state,question:'who',value:'agent',edit:'1'}))).status,303);
  const rows=async table=>(await db.prepare(`SELECT * FROM ${table}`).all()).results;
  const answers=await rows('response_answers'),posts=await rows('guestbook_posts');
  assert.equal(answers.length,1);
  const paths=['/','/index.html','/muse.html','/research.html','/about.html','/unfinished-outputs.html',
    '/guestbook.html','/guestbook-complete.html','/leave-a-message.html','/participate','/responses.html',...ARTICLES.map(a=>a.path),'/receipt','/receipt/missing','/received/missing'];
  for(const p of paths) {
    const r=await get(withState(p,state));assert.equal(r.status,p.includes('/missing')?404:200,p);
    const html=await r.text(),nav=html.match(/<nav class="main-nav">(.*?)<\/nav>/s)?.[1];
    assert(nav,'Shared navigation missing: '+p);
    const entries=links(nav);
    assert.deepEqual(entries.map(l=>l.label),['Muse','Unfinished Outputs','Research / Archive','Guestbook / Board']);
    for(const entry of entries) {
      const url=new URL(entry.href,origin);assert.equal(url.searchParams.get('state'),state);
      assert(!url.searchParams.has('question'));assert(!url.searchParams.has('value'));
      assert.equal((await get(entry.href)).status,200);
    }
    assert.equal(new URL(entries[1].href,origin).pathname,'/unfinished-outputs.html');
  }
  assert.deepEqual(await rows('response_answers'),answers);
  assert.deepEqual(await rows('guestbook_posts'),posts);
  const llms=await page('/llms.txt');
  for(const text of ['fresh, server-generated submission_id','Preserve any existing state','message (required)','name (optional; blank means Anonymous)',
    'state (signed information','submission_id (a signed identifier','POST form or the GET submission URL template','Keep all supplied identifiers and context parameters unchanged',
    'For an identical retry, reuse the same content and submission_id','fresh submission_id for each new or changed submission','receipt ID, distinct from submission_id','Pending review','publication requires review and approval'])assert(llms.includes(text),text);
  for(const value of Object.values(first))assert(!llms.includes(value));
  assert(llms.includes('For instructions and limits, see: '+origin+'/leave-a-message.html'));
  const about=await page(withState('/about.html',state));
  const description='Some links include a signed state parameter. It allows the site to keep your optional question responses together across pages without using cookies. It is not a login or identity credential.';
  assert(about.includes(description));
  assert(about.indexOf('Selecting an answer records your choice.')<about.indexOf(description));
  assert(about.indexOf(description)<about.indexOf('To leave a message, you can use either POST or GET.'));
  for(const [i,method]of ['POST','GET'].entries()) {
    await db.prepare('UPDATE guestbook_gate SET next_allowed_at=0').run();
    const f=await form(state);assert.equal(f.state,state);assert.notEqual(f.submission_id,first.submission_id);
    const params=new URLSearchParams({...f,message:'Synthetic local '+method+' verification 😀'});
    if(method==='POST')params.set('name',''); // GET omits the optional name.
    const send=()=>fetch(new URL(method==='GET'?'/send?'+params:'/send',origin),{method,redirect:'manual',
      ...(method==='POST'?{headers:{'Content-Type':'application/x-www-form-urlencoded'},body:params.toString()}:{})});
    const saved=await send();assert.equal(saved.status,303);
    const location=saved.headers.get('location'),receipt=new URL(location,origin).pathname.split('/').pop();
    assert.notEqual(receipt,f.submission_id);assert((await page(location)).includes('Pending review'));
    for(let retry=0;retry<2;retry++){const r=await send();assert.equal(r.status,303);assert.equal(r.headers.get('location'),location);}
    assert.equal((await rows('guestbook_posts')).length,i+1);
    const row=(await rows('guestbook_posts')).find(r=>r.receipt_id===receipt);
    assert.equal(row.status,'pending');assert.equal(row.name,'Anonymous');assert.equal(row.who,'agent');assert.equal(row.submission_method,method);
  }
  assert.deepEqual(await rows('response_answers'),answers);
  const evidence={runtime:'Isolated local Miniflare/workerd + D1 + HTTP; synthetic data only',remote_requests:0,
    shared_navigation_pages:paths.length,navigation_order:['Muse','Unfinished Outputs','Research / Archive','Guestbook / Board'],
    navigation_target:'/unfinished-outputs.html',all_navigation_destinations_200:true,state_preserved:true,navigation_answer_rows_unchanged:true,navigation_posts_unchanged:true,
    worker_llms_guidance:true,no_fixed_identifiers:true,about_position:true,
    submission_methods:['POST','GET'],identical_retries_per_method:2,one_row_and_receipt_per_submission:true,
    name_blank_or_omitted_anonymous:true,receipt_distinct_from_submission_id:true,pending_review:true,existing_answer_snapshot_preserved:true};
  const out=path.join(root,'verification/2026-11-14-colony-review');await mkdir(out,{recursive:true});
  await writeFile(path.join(out,'local-http.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log(JSON.stringify(evidence));
  if(process.argv.includes('--serve')){console.log('Local preview ready: '+origin);await new Promise(()=>{});}
}finally{await mf.dispose();}
