// Production reads only. Migration/deploy are explicit separate commands.
// SQL backup stays in ignored .cloudflare/private; evidence contains no tokens or content.
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir,readFile,writeFile } from 'node:fs/promises';
import { cloudflare,verifiedDatabase,query } from './cloudflare_api.mjs';
import { readTargetConfig,STAGING } from './deployment_targets.mjs';
import { discovery } from '../src/site.js';
const phase=process.argv[2];assert(['before','after-migration','after-deploy'].includes(phase));
const dir=new URL('../verification/2026-11-16-receipt/',import.meta.url);
await mkdir(dir,{recursive:true});
const api=await cloudflare(),target=await verifiedDatabase(api,'production'),config=await readTargetConfig('production');
const settings=await api(`workers/scripts/${target.worker}/settings`);
assert.equal(settings.bindings.find(b=>b.name==='DB')?.id,target.id);
for(const [name,value]of Object.entries(config.vars))assert.equal(settings.bindings.find(b=>b.name===name)?.text,value);
const deployment=async worker=>{const d=(await api(`workers/scripts/${worker}/deployments`)).deployments[0];return {id:d.id,versions:d.versions,created_on:d.created_on};};
const sql=async statement=>(await query(api,target,statement)).results;
const digest=value=>createHash('sha256').update(value).digest('hex');
const messages=html=>Object.fromEntries([...html.matchAll(/<article class="message[^>]*id="(message-\d+)"[^>]*>[\s\S]*?<\/article>/g)]
  .map(m=>[m[1],digest(m[0].replace(/([?&](?:amp;)?state=)[^"&]+/g,'$1[redacted]'))]));
const get=p=>fetch(new URL(p,target.url),{redirect:'manual'});
const evidence={phase,checked_at:new Date().toISOString(),source_commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',windowsHide:true}).trim(),
  worker:target.worker,database:target.id,production_deployment:await deployment(target.worker),staging_deployment:await deployment(STAGING.worker),
  secret_binding_names:settings.bindings.filter(b=>b.type==='secret_text').map(b=>b.name).sort(),
  migrations:(await sql('SELECT name FROM d1_migrations ORDER BY id')).map(r=>r.name),
  schema:(await sql('PRAGMA table_info(guestbook_posts)')).map(r=>r.name),
  posts:(await sql('SELECT count(*) n FROM guestbook_posts'))[0].n,
  answers:(await sql('SELECT count(*) n FROM response_answers'))[0].n,
  public_messages:{board:messages(await(await get('/guestbook.html')).text()),unfinished:messages(await(await get('/unfinished-outputs.html')).text())},
  test_posts:0,test_answers:0,moderation_operations:0};
const stage=await fetch(STAGING.url,{redirect:'manual'});assert(stage.status>=300&&stage.status<400);assert(new URL(stage.headers.get('location')).hostname.endsWith('cloudflareaccess.com'));evidence.staging_access_protected=true;
if(phase==='before') {
  assert(!evidence.schema.includes('published_at'));
  const llms=await get('/llms.txt');assert.equal(llms.status,200);evidence.llms_sha256=digest(await llms.text());
}else {
  const before=JSON.parse(await readFile(new URL('before.json',dir),'utf8'));
  assert.deepEqual(evidence.staging_deployment,before.staging_deployment);assert.deepEqual(evidence.secret_binding_names,before.secret_binding_names);
  assert.deepEqual(evidence.schema,[...before.schema,'published_at']);
  assert.deepEqual(evidence.migrations,[...before.migrations,'0007_guestbook_published_at.sql']);
  assert.deepEqual(evidence.public_messages,before.public_messages);
  const backup=await readFile(new URL('../.cloudflare/private/production-receipt-20261116.sql',import.meta.url),'utf8');
  const local=new DatabaseSync(':memory:');local.exec(backup);
  evidence.backup={private_path:'.cloudflare/private/production-receipt-20261116.sql',bytes:Buffer.byteLength(backup),sha256:digest(backup),local_restore_succeeded:true};
  evidence.preservation={};
  for(const table of ['guestbook_posts','response_answers']) {
    const old=local.prepare(`SELECT * FROM ${table}`).all(),current=await sql(`SELECT * FROM ${table}`);
    for(const row of old){const found=current.find(r=>table==='guestbook_posts'?r.id===row.id:r.response_group_id===row.response_group_id&&r.question_id===row.question_id&&r.target_id===row.target_id);assert(found,'Existing row missing');for(const key of Object.keys(row))assert.equal(found[key],row[key],'Existing data changed');if(table==='guestbook_posts')assert.equal(found.published_at,null);}
    assert.equal(current.length,old.length,'Unexpected test/user records appeared; review before continuing');
    evidence.preservation[table]={baseline:old.length,current:current.length,all_existing_columns_unchanged:true,...(table==='guestbook_posts'?{new_published_at_all_null:true}:{})};
  }
  for(const table of ['page_requests','page_request_daily']) {
    const old=local.prepare(`SELECT * FROM ${table}`).all(),current=await sql(`SELECT * FROM ${table}`);
    for(const row of old){const found=current.find(r=>table==='page_requests'?r.id===row.id:r.day===row.day&&r.page===row.page);assert(found);for(const key of Object.keys(row)){if(table==='page_request_daily'&&key==='requests')assert(found[key]>=row[key]);else assert.equal(found[key],row[key]);}}
    evidence.preservation[table]={baseline:old.length,current:current.length,existing_rows_preserved:true};
  }
  assert.deepEqual(await sql('SELECT * FROM guestbook_gate'),local.prepare('SELECT * FROM guestbook_gate').all().map(r=>({...r})));
  assert.deepEqual(await sql('PRAGMA foreign_key_check'),[]);local.close();
  if(phase==='after-migration')assert.deepEqual(evidence.production_deployment,before.production_deployment);
  if(phase==='after-deploy') {
    const llms=await get('/llms.txt');assert.equal(llms.status,200);assert.equal(await llms.text(),discovery('/llms.txt',new URL(target.url).origin));
    const form=await get('/leave-a-message.html');assert.equal(form.status,200);assert((await form.text()).includes('Save that Receipt ID'));
    const lookup=await get('/receipt');assert.equal(lookup.status,200);assert((await lookup.text()).includes('management UUIDs and submission IDs are not receipt IDs'));
    evidence.read_only_http={llms_matches_source:true,submission_id_guidance:true,receipt_id_guidance:true};
    for(const [path,status,error]of [['/receipt?format=json',400,'invalid_request'],['/receipt?format=json&id=NONEXISTENT_TEST_ID',404,'receipt_not_found'],['/receipt?format=json&id='+'Z'.repeat(43),404,'receipt_not_found'],['/receipt?format=xml&id=NONEXISTENT_TEST_ID',400,'invalid_request'],['/receipt?format=json&id=x&id=y',400,'invalid_request']]){
      for(const method of ['GET','HEAD']) {
        const r=await fetch(new URL(path,target.url),{method,redirect:'manual'});assert.equal(r.status,status);assert.equal(r.headers.get('content-type'),'application/json; charset=utf-8');assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('x-robots-tag'),'noindex');assert.equal(r.headers.get('referrer-policy'),'no-referrer');if(method==='HEAD')assert.equal(await r.text(),'');else assert.deepEqual(await r.json(),{error});
      }
    }
    evidence.read_only_http.json_errors_and_head=true;
    evidence.read_only_http.real_receipt_ids_used=false;
  }
}
await writeFile(new URL(phase+'.json',dir),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({phase,production_deployment:evidence.production_deployment,posts:evidence.posts,answers:evidence.answers,migrations:evidence.migrations,
  preservation:evidence.preservation,read_only_http:evidence.read_only_http,staging_unchanged:phase!=='before',test_posts:0,test_answers:0,moderation_operations:0}));
