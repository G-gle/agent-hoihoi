import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { database } from './sqlite_fixture.mjs';
import { adminQuery } from '../scripts/guestbook_admin.mjs';
import { discovery } from '../src/site.js';

const origin='https://receipt.test',id='R'.repeat(43);
function fixture() {
  const db=database(),env={DB:db,SITE_ORIGIN:origin}; // no cookie, state, JS or secret
  const get=(path,method='GET')=>worker.fetch(new Request(origin+path,{method}),env,{waitUntil(){throw new Error('No side effects expected');}});
  const add=(status='pending',receipt=id)=>db.sqlite.prepare("INSERT INTO guestbook_posts(id,created_at,name,message,status,receipt_id,submission_key) VALUES(?,?,?,?,?,?,?)")
    .run(crypto.randomUUID(),'2020-01-01T00:00:00Z','Private name','Private message',status,receipt,'private-key');
  const json=(suffix='',method='GET')=>get('/receipt?id='+id+'&format=json'+suffix,method);
  return {db,get,add,json};
}
const privacy=r=>{
  assert.equal(r.headers.get('content-type'),'application/json; charset=utf-8');
  assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('x-robots-tag'),'noindex');
  assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert.equal(r.headers.get('x-content-type-options'),'nosniff');
  assert(!r.headers.has('set-cookie'));
};
test('receipt JSON and HTML share states; approve is atomic, repeat stable, reject hides time, republish refreshes',async()=>{
  const f=fixture();f.add();
  const row=f.db.sqlite.prepare('SELECT * FROM guestbook_posts').get();
  const change=action=>{const q=adminQuery(action,{id:row.id});return f.db.sqlite.prepare(q.sql).all(...q.params);};
  const check=async(status,label,time=null)=>{
    const r=await f.json();privacy(r);assert.equal(r.status,200);
    assert.deepEqual(await r.json(),{receipt_id:id,status,published_at:time,url:status==='published'?origin+'/guestbook.html#message-'+row.public_no:null});
    const html=await f.get('/receipt?id='+id);assert.equal(html.status,200);assert((await html.text()).includes(label));
  };
  await check('pending','Pending review');
  const dbNow=()=>Date.parse(f.db.sqlite.prepare("SELECT strftime('%Y-%m-%dT%H:%M:%fZ','now') AS time").get().time);
  const start=dbNow();change('approve');
  const first=f.db.sqlite.prepare('SELECT published_at FROM guestbook_posts').get().published_at;
  assert(Date.parse(first)>=start&&Date.parse(first)<=dbNow());await check('published','Published',first);
  assert.deepEqual(change('approve'),[]);await check('published','Published',first);
  change('reject');await check('rejected','Not published');
  assert.equal(f.db.sqlite.prepare('SELECT published_at FROM guestbook_posts').get().published_at,first);
  // A known old publication makes a later re-publication deterministic without sleeping.
  f.db.sqlite.prepare('UPDATE guestbook_posts SET published_at=?').run('2020-01-01T00:00:00.000Z');
  change('approve');const next=f.db.sqlite.prepare('SELECT published_at FROM guestbook_posts').get().published_at;
  assert(Date.parse(next)>=start);await check('published','Published',next);
});
test('historical published rows retain null publication date and valid public link; migration preserves all existing columns',async()=>{
  const f=fixture();f.add('approved');
  // Recreate the pre-migration schema from the current data to check ALTER precisely.
  f.db.sqlite.exec('ALTER TABLE guestbook_posts DROP COLUMN published_at');
  const before=f.db.sqlite.prepare('SELECT * FROM guestbook_posts').all();f.db.apply('0007_guestbook_published_at.sql');
  const after=f.db.sqlite.prepare('SELECT * FROM guestbook_posts').all();
  for(const row of after){assert.equal(row.published_at,null);delete row.published_at;}
  assert.deepEqual(after,before);
  const data=await(await f.json()).json();assert.equal(data.status,'published');assert.equal(data.published_at,null);assert(data.url.endsWith('#message-1'));
});
test('all JSON input errors stay JSON and distinguish invalid input, missing receipt, methods and storage',async()=>{
  const f=fixture();f.add();
  const cases=[['/receipt?format=json',400,'invalid_request'],['/receipt?format=json&id=',400,'invalid_request'],
    ['/receipt?format=json&id=x',404,'receipt_not_found'],['/receipt?format=json&id='+'X'.repeat(43),404,'receipt_not_found'],
    ['/receipt?format=json&id='+id+'&id='+id,400,'invalid_request'],['/receipt?format=json&format=json&id='+id,400,'invalid_request'],
    ['/receipt?format=xml&id='+id,400,'invalid_request'],['/receipt?format=&id='+id,400,'invalid_request'],
    ['/receipt?format=json&id='+id+'&unknown=1',400,'invalid_request'],['/receipt?format=json&id=%FF',400,'invalid_request'],
    ['/receipt/'+id+'?id='+id+'&format=json',400,'invalid_request']];
  for(const [path,status,error]of cases)for(const method of ['GET','HEAD']){
    const r=await f.get(path,method);privacy(r);assert.equal(r.status,status,path);
    if(method==='HEAD')assert.equal(await r.text(),'');else assert.deepEqual(await r.json(),{error});
  }
  const method=await f.json('','POST');privacy(method);assert.equal(method.status,405);assert.equal(method.headers.get('allow'),'GET, HEAD');assert.deepEqual(await method.json(),{error:'method_not_allowed'});
  f.db.failRead=true;
  const down=await f.json();privacy(down);assert.equal(down.status,503);assert.deepEqual(await down.json(),{error:'temporarily_unavailable'});
  delete f.db.withSession;
  assert.equal((await f.json()).status,503);
});
test('receipt lookup rejects public numbers, UUIDs and submission keys and exposes only the four permitted fields',async()=>{
  const f=fixture();f.add('approved');const row=f.db.sqlite.prepare('SELECT * FROM guestbook_posts').get();
  for(const wrong of [row.id,row.public_no,row.submission_key,'signed.submission_id']){
    const r=await f.get('/receipt?format=json&id='+wrong);assert.equal(r.status,404);assert.deepEqual(await r.json(),{error:'receipt_not_found'});
  }
  const r=await f.json();assert.deepEqual(Object.keys(await r.json()).sort(),['published_at','receipt_id','status','url']);
});
test('HEAD and aliases are read-only with selected format, and HTML lookup has ID guidance',async()=>{
  const f=fixture();f.add();const before=f.db.sqlite.prepare('SELECT * FROM guestbook_posts').all();
  for(const path of ['/receipt?id='+id,'/receipt/'+id,'/received/'+id]){
    const html=await f.get(path);assert.equal(html.status,200);assert((await html.text()).includes('Receipt ID'));
    const h=await f.get(path+(path.includes('?')?'&':'?')+'format=json','HEAD');privacy(h);assert.equal(h.status,200);assert.equal(await h.text(),'');
  }
  const page=await f.get('/receipt');assert.equal(page.status,200);assert((await page.text()).includes('management UUIDs and submission IDs are not receipt IDs'));
  assert.equal((await f.get('/receipt?id=')).status,400);
  assert.deepEqual(f.db.sqlite.prepare('SELECT * FROM guestbook_posts').all(),before);
  assert.equal(f.db.sqlite.prepare("SELECT count(*) n FROM sqlite_master WHERE name='response_answers'").get().n,0);
});
test('llms alone discovers HTML/JSON status, identifiers, unknown dates and failure codes',()=>{
  const text=discovery('/llms.txt',origin);
  for(const part of ['## Submission status',origin+'/leave-a-message.html',origin+'/receipt?id=RECEIPT_ID',
    origin+'/receipt?id=RECEIPT_ID&format=json','pending / published / rejected','management UUIDs','submission_id',
    'older published messages can have null','400 invalid_request','404 receipt_not_found','503 temporarily_unavailable','405 method_not_allowed'])assert(text.includes(part),part);
  assert(!text.includes('state='));
});
