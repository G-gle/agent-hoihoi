
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const backup=process.argv[2];
if(!backup)throw new Error('Specify a private pre-removal SQL backup path.');
const db=new DatabaseSync(':memory:');
const sha=value=>createHash('sha256').update(value).digest('hex');
const quote=name=>'"'+name.replaceAll('"','""')+'"';
try {
  db.exec(await readFile(backup,'utf8'));
  db.exec('PRAGMA foreign_keys=ON');
  const tables=db.prepare("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name").all().map(row=>row.name);
  if(!tables.includes('response_answers'))throw new Error('Survey table is absent.');
  for(const table of tables) {
    if(db.prepare('PRAGMA foreign_key_list('+quote(table)+')').all().some(row=>row.table==='response_answers'))throw new Error('Unexpected survey table dependency.');
  }
  if(db.prepare("SELECT count(*) AS n FROM sqlite_schema WHERE tbl_name<>'response_answers' AND lower(sql) LIKE '%response_answers%'").get().n)throw new Error('Unexpected external schema dependency.');
  if(db.prepare('PRAGMA foreign_key_check').all().length)throw new Error('Backup has foreign key violations.');
  const snapshot=()=>{
    const preserved=tables.filter(name=>name!=='response_answers');
    return Object.fromEntries(preserved.map(name=>{
      const rows=db.prepare('SELECT * FROM '+quote(name)).all().map(row=>JSON.stringify(row)).sort();
      return [name,{count:rows.length,digest:sha(JSON.stringify(rows))}];
    }));
  };
  const schema=()=>JSON.stringify(db.prepare("SELECT * FROM sqlite_schema WHERE tbl_name<>'response_answers' ORDER BY type,name").all());
  const originalSchema=schema();
  const before=snapshot(),answers=db.prepare('SELECT count(*) AS n FROM response_answers').get().n;
  db.exec(await readFile(new URL('../migrations/0008_remove_survey.sql',import.meta.url),'utf8'));
  if(JSON.stringify(snapshot())!==JSON.stringify(before)||schema()!==originalSchema)throw new Error('Preserved data or schema mismatch.');
  if(db.prepare("SELECT count(*) AS n FROM sqlite_schema WHERE name='response_answers' OR tbl_name='response_answers'").get().n)throw new Error('Survey table or index remains.');
  if(db.prepare('PRAGMA foreign_key_check').all().length)throw new Error('Foreign key check failed after removal.');
  console.log(JSON.stringify({local_restore:true,local_migration:true,answers_removed:answers,preserved_counts:Object.fromEntries(Object.entries(before).map(([table,value])=>[table,value.count])),all_other_rows_identical:true,foreign_key_check:true}));
} catch {
  // SQL backups may contain private data. Never print original SQL errors or values.
  console.error('Private backup verification failed. Review backup/schema in a protected local environment.');
  process.exitCode=1;
} finally { db.close(); }
