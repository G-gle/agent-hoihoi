// Production verification: public-page GETs and deployment metadata only.
// Never follows answer/submission links or changes D1 records/settings/secrets.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { cloudflare, verifiedDatabase } from './cloudflare_api.mjs';
import { PRODUCTION, STAGING, readTargetConfig } from './deployment_targets.mjs';
import { ARTICLES } from '../src/articles.generated.js';
import { ABOUT } from '../src/site_copy.js';
import { discovery } from '../src/site.js';

const phase=process.argv[2];assert(['before','after'].includes(phase));
const dir=new URL('../verification/2026-11-14-colony-production/',import.meta.url);
const origin=new URL(PRODUCTION.url).origin,api=await cloudflare();
const target=await verifiedDatabase(api,'production'),config=await readTargetConfig('production');
const deployment=async worker=>{const d=(await api(`workers/scripts/${worker}/deployments`)).deployments[0];return {id:d.id,versions:d.versions,created_on:d.created_on};};
const settings=await api(`workers/scripts/${target.worker}/settings`);
for(const [name,value]of Object.entries(config.vars))assert.equal(settings.bindings.find(b=>b.name===name)?.text,value,'Live variable mismatch: '+name);
assert.equal(settings.bindings.find(b=>b.name==='DB')?.id,target.id);
const secrets=settings.bindings.filter(b=>b.type==='secret_text').map(b=>b.name).sort();
assert(secrets.includes('PARTICIPATION_SECRET'));
const get=async p=>{const r=await fetch(new URL(p,origin),{redirect:'manual'});assert.equal(r.status,p.includes('/missing')?404:200,p);return r.text();};
const digest=text=>createHash('sha256').update(text).digest('hex');
const messages=html=>Object.fromEntries([...html.matchAll(/<article class="message[^>]*id="(message-\d+)"[^>]*>[\s\S]*?<\/article>/g)]
  .map(m=>[m[1],digest(m[0].replace(/([?&](?:amp;)?state=)[^"&]+/g,'$1[redacted]'))]));
const evidence={phase,checked_at:new Date().toISOString(),source_commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',windowsHide:true}).trim(),
  production_worker:target.worker,production_database:target.id,production_deployment:await deployment(target.worker),
  staging_deployment:await deployment(STAGING.worker),secret_binding_names:secrets,
  public_messages:{board:messages(await get('/guestbook.html')),unfinished:messages(await get('/unfinished-outputs.html'))},
  test_posts:0,test_answers:0,data_mutations:0};
if(phase==='after') {
  const before=JSON.parse(await readFile(new URL('before.json',dir),'utf8'));
  assert.deepEqual(evidence.staging_deployment.versions,before.staging_deployment.versions);
  assert.deepEqual(secrets,before.secret_binding_names);
  for(const section of ['board','unfinished'])for(const [id,hash]of Object.entries(before.public_messages[section]))
    assert.equal(evidence.public_messages[section][id],hash,'Existing published message changed: '+id);
  assert(Object.keys(before.public_messages.unfinished).length>0,'Existing unfinished example must be present');
  const paths=['/','/index.html','/muse.html','/research.html','/about.html','/unfinished-outputs.html','/guestbook.html',
    '/guestbook-complete.html','/leave-a-message.html','/participate','/responses.html',...ARTICLES.map(a=>a.path),'/receipt','/receipt/missing','/received/missing'];
  const home=await get('/'),state=new URL(home.match(/<a class="brand" href="([^"]+)"/)[1].replace(/&amp;/g,'&'),origin).searchParams.get('state');
  evidence.pages={};
  for(const p of paths) {
    const html=await get(p+'?'+new URLSearchParams({state}));
    const nav=html.match(/<nav class="main-nav">(.*?)<\/nav>/s)?.[1];assert(nav,p);
    const links=[...nav.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(m=>({href:m[1].replace(/&amp;/g,'&'),label:m[2]}));
    assert.deepEqual(links.map(l=>l.label),['Muse','Unfinished Outputs','Research / Archive','Guestbook / Board']);
    for(const l of links)assert.equal(new URL(l.href,origin).searchParams.get('state'),state);
    assert.equal(new URL(links[1].href,origin).pathname,'/unfinished-outputs.html');
    evidence.pages[p]=p.includes('/missing')?404:200;
  }
  const unfinished=await get('/unfinished-outputs.html?'+new URLSearchParams({state}));
  assert(unfinished.includes('<h1>Unfinished Outputs</h1>'));
  const llms=await get('/llms.txt');assert.equal(llms,discovery('/llms.txt',origin));assert(!llms.includes(state));
  const about=await get('/about.html');assert(about.includes(ABOUT));
  evidence.navigation_order_and_state_preserved=true;evidence.llms_exact_expected_copy=true;evidence.about_exact_expected_copy=true;
  evidence.existing_published_messages_preserved=true;evidence.no3_example_preserved=true;evidence.staging_unchanged=true;
}
await mkdir(dir,{recursive:true});await writeFile(new URL(phase+'.json',dir),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({phase,source_commit:evidence.source_commit,production_deployment:evidence.production_deployment,
  published_messages:Object.fromEntries(Object.entries(evidence.public_messages).map(([key,value])=>[key,Object.keys(value).length])),
  ...(phase==='after'?{navigation:true,llms:true,about:true,existing_messages_preserved:true,no3_preserved:true,staging_unchanged:true}:{}),
  test_posts:0,test_answers:0,data_mutations:0}));
