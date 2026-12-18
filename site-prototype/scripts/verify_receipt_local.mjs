// Synthetic submissions in an ephemeral real workerd/D1 runtime, never remote.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { realpathSync } from 'node:fs';
import { mkdir,readFile,readdir,writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { adminQuery } from './guestbook_admin.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const require=createRequire(realpathSync(path.join(root,'node_modules/wrangler/package.json')));
const {Miniflare,convertV4MiniflareOptions}=require('miniflare'),{build}=require('esbuild');
const bundled=await build({entryPoints:[path.join(root,'src/worker.js')],bundle:true,format:'esm',platform:'browser',write:false});
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:bundled.outputFiles[0].text,compatibilityDate:'2026-10-21',host:'127.0.0.1',port:8791,d1Databases:['DB'],
  bindings:{PARTICIPATION_SECRET:'synthetic-receipt-local-test-secret-only',ENABLE_GUESTBOOK:'true'},
  serviceBindings:{ASSETS:async()=>new Response('not found',{status:404})}}));
try {
  const origin=await mf.ready,db=await mf.getD1Database('DB');
  const migrate=async name=>{const sql=(await readFile(path.join(root,'migrations',name),'utf8')).replace(/--[^\n]*/g,'').split(';').map(s=>s.trim()).filter(Boolean);await db.batch(sql.map(s=>db.prepare(s)));};
  for(const name of (await readdir(path.join(root,'migrations'))).filter(n=>n.endsWith('.sql')).sort())if(name<'0007')await migrate(name);
  await db.prepare("INSERT INTO guestbook_posts(id,created_at,name,message,status,receipt_id) VALUES(?,?,?,?,?,?)")
    .bind(crypto.randomUUID(),'2020-01-01T00:00:00Z','Historical fixture','Historical fixture','approved','H'.repeat(43)).run();
  const rows=async()=> (await db.prepare('SELECT * FROM guestbook_posts ORDER BY public_no').all()).results;
  const before=await rows();await migrate('0007_guestbook_published_at.sql');
  const after=await rows();for(const r of after){assert.equal(r.published_at,null);delete r.published_at;}assert.deepEqual(after,before);
  const get=(p,method='GET')=>fetch(new URL(p,origin),{method,redirect:'manual'});
  const check=async(id,status)=>{
    const p='/receipt?'+new URLSearchParams({id,format:'json'}),r=await get(p);assert.equal(r.status,200);
    assert.equal(r.headers.get('content-type'),'application/json; charset=utf-8');assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('x-robots-tag'),'noindex');assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert(!r.headers.has('set-cookie'));
    const value=await r.json();assert.equal(value.status,status);assert.deepEqual(Object.keys(value).sort(),['published_at','receipt_id','status','url']);
    const h=await get(p,'HEAD');assert.equal(h.status,200);assert.equal(h.headers.get('content-type'),r.headers.get('content-type'));assert.equal(await h.text(),'');
    const html=await get('/receipt?id='+id);assert.equal(html.status,200);assert((await html.text()).includes({pending:'Pending review',published:'Published',rejected:'Not published'}[status]));
    return value;
  };
  const historical=await check('H'.repeat(43),'published');assert.equal(historical.published_at,null);assert(historical.url.endsWith('#message-1'));
  const prior=await rows();
  await migrate('0008_remove_survey.sql');
  assert.deepEqual(await rows(),prior);
  assert.equal((await db.prepare("SELECT count(*) n FROM sqlite_master WHERE name='response_answers' OR name='response_totals'").first()).n,0);
  assert.deepEqual(await check('H'.repeat(43),'published'),historical);
  for(const method of ['POST','GET']) {
    await db.prepare('UPDATE guestbook_gate SET next_allowed_at=0').run();
    const html=await(await get('/leave-a-message.html')).text();assert(html.includes('Save that Receipt ID'));
    const fields=Object.fromEntries([...html.matchAll(/<input type="hidden" name="([^"]+)" value="([^"]*)"/g)].map(m=>[m[1],m[2].replace(/&amp;/g,'&')]));
    const params=new URLSearchParams({...fields,message:'Synthetic '+method+' 日本語😀',name:''});
    const send=()=>fetch(new URL(method==='GET'?'/send?'+params:'/send',origin),{method,redirect:'manual',...(method==='POST'?{headers:{'Content-Type':'application/x-www-form-urlencoded'},body:params.toString()}:{})});
    const saved=await send();assert.equal(saved.status,303);const location=saved.headers.get('location'),id=new URL(location,origin).pathname.split('/').pop();
    const receiptHTML=await(await get(location)).text();assert(receiptHTML.includes('Save this Receipt ID'));
    await check(id,'pending');assert.equal((await send()).headers.get('location'),location);
    params.set('message','Changed synthetic retry');assert.equal((await send()).status,409);
    const row=await db.prepare('SELECT * FROM guestbook_posts WHERE receipt_id=?').bind(id).first();assert.equal(row.message,'Synthetic '+method+' 日本語😀');
    const change=async action=>{const q=adminQuery(action,{id:row.id});return db.prepare(q.sql).bind(...q.params).all();};
    const dbNow=async()=>Date.parse((await db.prepare("SELECT strftime('%Y-%m-%dT%H:%M:%fZ','now') AS time").first()).time);
    const started=await dbNow();await change('approve');const first=await check(id,'published');assert(Date.parse(first.published_at)>=started&&Date.parse(first.published_at)<=await dbNow());
    assert.equal(first.url,new URL('/guestbook.html#message-'+row.public_no,origin).href);assert(!first.url.includes('state'));
    assert.equal((await change('approve')).results.length,0);assert.deepEqual(await check(id,'published'),first);
    await change('reject');const rejected=await check(id,'rejected');assert.equal(rejected.published_at,null);assert.equal(rejected.url,null);
    await db.prepare('UPDATE guestbook_posts SET published_at=? WHERE id=?').bind('2020-01-01T00:00:00.000Z',row.id).run();
    await change('approve');assert(Date.parse((await check(id,'published')).published_at)>=started);
    for(const wrong of [row.id,String(row.public_no),fields.submission_id]){const r=await get('/receipt?'+new URLSearchParams({id:wrong,format:'json'}));assert.equal(r.status,404);assert.deepEqual(await r.json(),{error:'receipt_not_found'});}
  }
  const stable=await rows();
  for(const [p,status]of [['/receipt?format=json',400],['/receipt?format=json&id=x',404],['/receipt?format=json&format=json',400],['/receipt?format=xml',400]]){
    const r=await get(p);assert.equal(r.status,status);assert.equal(r.headers.get('content-type'),'application/json; charset=utf-8');await r.json();
  }
  const llms=await(await get('/llms.txt')).text();assert(llms.includes('## Submission status'));assert(llms.includes('GET '+new URL('/receipt',origin).href+'?id=RECEIPT_ID&format=json'));
  assert.deepEqual(await rows(),stable);
  assert.deepEqual((await db.prepare('PRAGMA foreign_key_check').all()).results,[]);
  const evidence={checked_at:new Date().toISOString(),runtime:'Miniflare/workerd + actual D1 + HTTP',synthetic_only:true,remote_requests:0,submission_methods:['POST','GET'],
    html_and_json_without_cookie_js_state:true,pending_published_rejected_republished:true,repeat_approval_timestamp_stable:true,historical_published_at_null:true,migration_all_existing_columns_preserved:true,
    same_retry_same_receipt:true,changed_retry_409_original_unchanged:true,wrong_identifier_types_404:true,head_body_empty:true,privacy_headers_and_four_fields:true,lookup_no_post_answer_notification_side_effects:true,llms_discovery:true};
  await mkdir(path.join(root,'.cloudflare/remove-survey-verification'),{recursive:true});await writeFile(path.join(root,'.cloudflare/remove-survey-verification/receipt-runtime.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify(evidence));
} finally {await mf.dispose();}
