// Read-only public deployment checks. Production posts are not created or deleted.
// No cookies/JS and no private URL output. Normal GET observation remains active.
import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { cloudflare,query,verifiedDatabase } from './cloudflare_api.mjs';
import { PRODUCTION,STAGING,readTargetConfig } from './deployment_targets.mjs';
import { ARTICLES } from '../src/articles.generated.js';
import { discovery } from '../src/site.js';
const api=await cloudflare(),target=await verifiedDatabase(api,'production');await readTargetConfig('production');
const origin=new URL(PRODUCTION.url).origin;
const get=p=>fetch(new URL(p,origin),{redirect:'manual'});
const unescape=s=>s.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const links=html=>[...html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map(m=>({url:unescape(m[1]),label:unescape(m[2])}));
const follow=(html,label)=>{const found=links(html).find(l=>l.label===label);assert(found,'Required public link missing');return found.url;};
const evidence={checked_at:new Date().toISOString(),checkout_commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',windowsHide:true}).trim(),environment:'production',cookies_used:false,javascript_used:false,pages:{}};
// Compare database IDs, avoiding clock skew between this client and Workers.
const logCursor=(await query(api,target,'SELECT coalesce(max(id),0) AS n FROM page_requests')).results[0].n;
for(const p of ['/','/index.html','/muse.html','/research.html','/about.html','/unfinished-outputs.html','/guestbook.html',...ARTICLES.map(a=>a.path),'/llms.txt','/robots.txt','/sitemap.xml']){
  const response=await get(p),html=await response.text();assert.equal(response.status,200,'Public resource failed: '+p);
  if(p.endsWith('.html')||p==='/'){
    assert(!/<script\b/i.test(html));assert(html.includes('Home</a> · '));assert.equal(response.headers.get('cache-control'),'no-store');assert(!response.headers.has('set-cookie'));
  }
  if(p==='/')assert(!html.includes('Pulled by My Material'));
  if(p==='/muse.html')assert(html.includes('2026-11-12'));
  if(['/llms.txt','/robots.txt','/sitemap.xml'].includes(p))assert.equal(html,discovery(p,origin));
  if(p==='/sitemap.xml'){assert(!html.includes('responses.html'));for(const article of ARTICLES)assert(html.includes(origin+article.path));}
  if(p.endsWith('.html')||p==='/')assert(!links(html).some(l=>{const u=new URL(l.url,origin);return u.origin===origin&&(u.searchParams.has('state')||['/participate','/respond','/responses.html'].includes(u.pathname));}));
  evidence.pages[p]=response.status;
}
const home=await(await get('/')).text();
let html=await(await get(follow(home,'View Muse'))).text();
const article=ARTICLES.find(a=>a.section==='muse');
assert.equal(new URL(follow(html,article.title),origin).pathname,article.path);
html=await(await get(article.path)).text();
const comment=new URL(follow(html,'Write a comment or question'),origin);
assert.equal(comment.pathname,'/leave-a-message.html');assert.equal(comment.searchParams.get('article'),article.slug);
html=await(await get(comment.href)).text();assert(html.includes('<h1>Leave a message'));
assert.match(html,/name="submission_id"/);assert.doesNotMatch(html,/name="state"/);
for(const path of ['/respond?state=obsolete','/responses.html','/participate?home=1','/participate?to=https://example.invalid']) {
  for(const method of ['GET','HEAD']) {
    const r=await fetch(new URL(path,origin),{method,redirect:'manual'});assert.equal(r.status,410);assert.equal(r.headers.get('x-robots-tag'),'noindex');
  }
}
const legacy=await get('/participate?'+new URLSearchParams({to:article.path,article:article.slug,state:'obsolete'}));
assert.equal(legacy.status,303);assert.equal(legacy.headers.get('location'),article.path);
const message=await get('/participate?'+new URLSearchParams({to:'/leave-a-message.html',article:article.slug,source:article.section,state:'obsolete'}));
assert.equal(message.status,303);assert.equal(new URL(message.headers.get('location'),origin).searchParams.get('article'),article.slug);
assert(!new URL(message.headers.get('location'),origin).searchParams.has('state'));
const llms=await(await get('/llms.txt')).text();assert(llms.includes('POST or GET'));assert(!llms.includes('associated state value'));
evidence.production_write_test_performed=false;
evidence.survey_routes_retired=true;evidence.direct_navigation_and_submission_form=true;
const invalidReceipt=await get('/receipt/not-a-valid-receipt');
assert.equal(invalidReceipt.status,404);assert.equal(invalidReceipt.headers.get('x-robots-tag'),'noindex');
assert((await invalidReceipt.text()).includes('Receipt Not Found'));
evidence.invalid_receipt_noindex=true;
const stage=await fetch(STAGING.url,{redirect:'manual'});evidence.staging_still_access_protected=stage.status===302&&new URL(stage.headers.get('location')).hostname.endsWith('.cloudflareaccess.com');assert(evidence.staging_still_access_protected);
const current=await api(`workers/scripts/${target.worker}/deployments`);evidence.worker_version=current.deployments[0].versions;
const logs={};
for(const article of ARTICLES){const row=(await query(api,target,'SELECT (SELECT count(*) FROM page_requests WHERE page=? AND id>?) AS raw,(SELECT coalesce(sum(requests),0) FROM page_request_daily WHERE page=?) AS daily',[article.page,logCursor,article.page])).results[0];assert(row.raw>0&&row.daily>0);logs[article.slug]=row;}
evidence.article_logs=logs;evidence.email_inbox_delivery_independently_confirmed=false;
await mkdir('.cloudflare/remove-survey-verification',{recursive:true});await writeFile('.cloudflare/remove-survey-verification/production-http.json',JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify(evidence));
