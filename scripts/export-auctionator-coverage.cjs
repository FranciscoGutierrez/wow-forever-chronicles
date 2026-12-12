// Node 22.13+. Read-only: outputs only base item IDs, prices, dates and aggregate counts.
const path=require('node:path'),{DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(process.argv[2]||path.join(process.env.USERPROFILE||process.env.HOME,'Developer','Azeroth Market Intelligence','market.sqlite'),{readOnly:true});
const capture=db.prepare('SELECT id,saved_utc FROM capture ORDER BY id DESC LIMIT 1').get();
const summary=db.prepare('SELECT count(*) records,count(DISTINCT item_id) uniqueIds,sum(variant IS NOT NULL) variants FROM listing WHERE capture_id=? AND market=?');
const history=db.prepare('SELECT count(*) dailyRecords,count(DISTINCT day) days FROM daily WHERE market=?');
const base=db.prepare('SELECT l.item_id id,l.last_day day,l.latest_copper copper,d.day previousDay,d.low_copper previousCopper FROM listing l LEFT JOIN daily d ON d.market=l.market AND d.db_key=l.db_key AND d.day=(SELECT max(d2.day) FROM daily d2 WHERE d2.market=l.market AND d2.db_key=l.db_key AND d2.day<l.last_day) WHERE l.capture_id=? AND l.market=? AND l.variant IS NULL ORDER BY l.item_id');
if(!capture)throw Error('No imported Auctionator capture');
const extraDays=db.prepare('SELECT day,low_copper FROM daily WHERE market=? AND db_key=? AND day<? ORDER BY day DESC LIMIT 90');
const output={schema:1,savedAt:capture.saved_utc,markets:{}};
for(const faction of ['alliance','horde']){
  const m='PvE '+faction[0].toUpperCase()+faction.slice(1);
  output.markets[faction]={...summary.get(capture.id,m),...history.get(m),quotes:base.all(capture.id,m).map(o=>{
    if(o.previousDay==null)return [o.id,o.day,o.copper];
    const more=extraDays.all(m,String(o.id),o.previousDay).map(d=>[d.day,d.low_copper]);
    return more.length?[o.id,o.day,o.copper,o.previousDay,o.previousCopper,more]:
      [o.id,o.day,o.copper,o.previousDay,o.previousCopper];
  })};
}

process.stdout.write(JSON.stringify(output)+'\n');
