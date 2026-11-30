// Server-owned, append-only audit records. No document bodies or credentials are stored.
export const AUDIT_DEFAULTS={pageViews:true,ip:true,device:true,changes:true,retentionDays:365};
const parse=(s,f={})=>{try{return JSON.parse(s);}catch{return f;}};
const clip=(s,n=240)=>String(s??'').slice(0,n);
const rows=(w,q,...v)=>w.sql.exec(q,...v).toArray();
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export const auditAdmin=(w,id)=>['소유자','관리자'].includes(w.roles().role(id));
export function auditInit(w){
 w.sql.exec(`CREATE TABLE IF NOT EXISTS audit_events(seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT UNIQUE NOT NULL,at TEXT NOT NULL,actor TEXT NOT NULL,kind TEXT NOT NULL,category TEXT NOT NULL,target TEXT,request_id TEXT,result TEXT,risk TEXT,data TEXT NOT NULL)`);
 for(const [name,cols] of [['time','at,seq'],['actor','actor,at'],['kind','kind,at'],['target','target,at'],['request','request_id']])w.sql.exec(`CREATE INDEX IF NOT EXISTS audit_${name} ON audit_events(${cols})`);
 w.sql.exec('CREATE TABLE IF NOT EXISTS audit_config(k TEXT PRIMARY KEY,v TEXT NOT NULL)');
 w.sql.exec("INSERT OR IGNORE INTO audit_config VALUES ('policy',?)",JSON.stringify(AUDIT_DEFAULTS));
 w.sql.exec("INSERT OR IGNORE INTO audit_config VALUES ('legacy_end',?)",String(rows(w,'SELECT COALESCE(MAX(id),0) n FROM history')[0].n));
 w.sql.exec("INSERT OR IGNORE INTO audit_config VALUES ('legacy_cursor','0')");
 w.sql.exec("CREATE TRIGGER IF NOT EXISTS audit_immutable BEFORE UPDATE ON audit_events BEGIN SELECT RAISE(ABORT,'Audit records are immutable'); END");
 w.sql.exec(`CREATE TRIGGER IF NOT EXISTS audit_delete_guard BEFORE DELETE ON audit_events WHEN OLD.at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-'||COALESCE(json_extract((SELECT v FROM audit_config WHERE k='policy'),'$.retentionDays'),365)||' days') BEGIN SELECT RAISE(ABORT,'Audit records cannot be deleted individually'); END`);
}
export function auditPolicy(w){return {...AUDIT_DEFAULTS,...parse(rows(w,"SELECT v FROM audit_config WHERE k='policy'")[0]?.v)};}
export function auditContext(w,req,id){
 const m=(w.get('meta:members')||{})[id]||{},name=rows(w,'SELECT name FROM users WHERE employee=?',id)[0]?.name||rows(w,'SELECT name FROM removed_users WHERE employee=?',id)[0]?.name||id;
 return {requestId:crypto.randomUUID(),actor:{id,name,email:m.email||'',role:m.role|| (id==='system'?'시스템':'멤버'),department:m.department||'',avatar:m.avatar||'',snapshot:true},ip:clip(req.headers.get('CF-Connecting-IP'),80),ua:clip(req.headers.get('User-Agent'),350)};
}
function device(ua){return {browser:/Edg\//.test(ua)?'Edge':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':ua?'기타':'',os:/Windows/.test(ua)?'Windows':/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Macintosh/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':''};}
function safeValue(v){if(v==null)return v;if(typeof v==='string')return clip(v,600);if(typeof v==='number'||typeof v==='boolean')return v;if(Array.isArray(v))return v.slice(0,30).map(x=>typeof x==='object'?'[항목]':safeValue(x));return '[구조 변경]';}
export function auditWrite(w,ctx,event){
 const policy=auditPolicy(w),at=event.at||new Date().toISOString(),id=event.id||crypto.randomUUID();
 const data={id,at,actor:ctx.actor,requestId:ctx.requestId,kind:event.kind,category:event.category||event.kind.split('.')[0],targetId:clip(event.targetId),targetName:clip(event.targetName),path:clip(event.path,500),visibility:event.visibility||'내부',result:event.result||'success',risk:event.risk||'normal',field:clip(event.field),before:policy.changes?event.before:undefined,after:policy.changes?event.after:undefined,ip:policy.ip?ctx.ip:'',...(policy.device?device(ctx.ua):{}),legacy:!!event.legacy,note:clip(event.note,500)};
 w.sql.exec('INSERT OR IGNORE INTO audit_events(id,at,actor,kind,category,target,request_id,result,risk,data) VALUES(?,?,?,?,?,?,?,?,?,?)',id,at,ctx.actor.id,data.kind,data.category,data.targetId,ctx.requestId,data.result,data.risk,JSON.stringify(data));return data;
}
function target(w,id,v){const project=v?.proj&&w.get('project:'+v.proj);return {targetId:id,targetName:v?.title||v?.full||v?.name||({'meta:members':'멤버','meta:settings':'워크스페이스 설정','meta:head':'프로젝트 개요','meta:rows':'자료실 목록','meta:archive':'자료실 카드','meta:tabs':'자료실 탭'}[id])||id,path:[project?.full||project?.name,v?.title||v?.name].filter(Boolean).join(' > '),visibility:v?.status==='draft'?'개인':'내부'};}
const fields={title:'이름',name:'이름',full:'이름',people:'담당자',due:'마감일',end:'마감일',st:'진행 상태',pri:'우선순위',proj:'프로젝트',status:'게시 상태',email:'이메일',phone:'연락처',role:'역할',wsName:'워크스페이스 이름',sessionDays:'로그인 유지 기간'};
export function auditChange(w,ctx,c,before,after){
 if(JSON.stringify(before)===JSON.stringify(after))return;
 if(c.id.startsWith('meta:inbox:')||['meta:order','meta:flags'].includes(c.id))return;
 const t=target(w,c.id,after||before),f=c.field||'',a=f?before?.[f]:before,b=f?after?.[f]:after;
 if(c.id==='meta:members'){
  const ids=f?[f]:[...new Set([...Object.keys(before||{}),...Object.keys(after||{})])];
  for(const id of ids){const old=before?.[id]||{},next=after?.[id]||{};for(const key of ['role','email','phone','title','avatar'])if(JSON.stringify(old[key])!==JSON.stringify(next[key]))auditWrite(w,ctx,{kind:key==='role'?'permission.role':key==='email'?'account.email':'account.profile',targetId:'user:'+id,targetName:rows(w,'SELECT name FROM users WHERE employee=?',id)[0]?.name||id,field:fields[key]||key,before:key==='avatar'?'이전 프로필 사진':safeValue(old[key]),after:key==='avatar'?'변경된 프로필 사진':safeValue(next[key]),risk:key==='role'?'important':'normal'});}return;
 }
 if(f==='comments'){
  const olds=new Map((before?.comments||[]).map((x,i)=>[x.id||String(i),x])),news=new Map((after?.comments||[]).map((x,i)=>[x.id||String(i),x]));
  for(const [id,x] of news){const old=olds.get(id);if(!old||JSON.stringify(old)!==JSON.stringify(x))auditWrite(w,ctx,{...t,kind:!old?'comment.create':old.resolved!==x.resolved?(x.resolved?'comment.resolve':'comment.reopen'):'comment.edit',note:'댓글 ID: '+id});}
  for(const id of olds.keys())if(!news.has(id))auditWrite(w,ctx,{...t,kind:'comment.delete',note:'댓글 ID: '+id});return;
 }
 let category=c.id.startsWith('meta:')?'workspace':(after||before)?.type==='action'||c.id.startsWith('partner:')?'database':'page';
 let op=!before?'create':!after?'delete':f==='status'&&b==='trash'?'trash':f==='status'&&a==='trash'?'restore':f==='status'&&b==='published'?'publish':['title','name','full'].includes(f)?'rename':f==='proj'?'move':f==='people'?'assignee':['due','end'].includes(f)?'deadline':f==='st'?(b==='done'?'complete':'status'):f==='pri'?'priority':f==='body'?'edit':'property';
 if(c.id==='meta:settings')category=f==='security'?'admin':'workspace';
 const allowed=new Set(Object.keys(fields));
 auditWrite(w,ctx,{...t,kind:category+'.'+op,field:fields[f]||(f==='body'?'본문':f||'항목'),before:allowed.has(f)?safeValue(a):undefined,after:allowed.has(f)?safeValue(b):undefined,note:f==='body'?'본문 변경 내용은 감사 로그에 저장하지 않습니다.':'',risk:['delete','trash'].includes(op)?'attention':'normal'});
}
export function auditImport(w){
 const cursor=Number(rows(w,"SELECT v FROM audit_config WHERE k='legacy_cursor'")[0]?.v||0),end=Number(rows(w,"SELECT v FROM audit_config WHERE k='legacy_end'")[0]?.v||0);if(cursor>=end)return false;
 const batch=rows(w,'SELECT * FROM history WHERE id>? AND id<=? ORDER BY id LIMIT 500',cursor,end);
 w.ctx.storage.transactionSync(()=>{for(const h of batch){const changes=parse(h.changed,null),list=Array.isArray(changes)?changes:[changes],seen=new Set();for(let i=0;i<list.length;i++){const c=list[i];if(!c)continue;const rid=c.id||'',key=rid+'|'+(c.op||c.event||c.field);if(seen.has(key))continue;seen.add(key);
  if(rid.startsWith('meta:inbox:'))continue;
  const cat=c.event==='login'?'account':c.event?'system':rid.startsWith('meta:')?'workspace':c.ty==='action'||rid.startsWith('partner:')?'database':'page';
  const op=c.event==='login'?'login':c.event||c.op||(c.field==='comments'?'comment':c.field?'edit':c.before==null?'create':c.after==null?'delete':'edit');
  const current=rows(w,'SELECT name FROM users WHERE employee=?',h.employee)[0],former=rows(w,'SELECT name FROM removed_users WHERE employee=?',h.employee)[0];
  auditWrite(w,{requestId:'legacy:'+h.id,actor:{id:h.employee,name:current?.name||former?.name||h.employee,email:'',role:h.employee==='system'?'시스템':'',department:'',snapshot:false},ip:'',ua:''},{id:'legacy:'+h.id+':'+i,at:h.at,kind:cat+'.'+op,category:cat,targetId:rid,targetName:c.t||c.title||'',field:fields[c.field]||c.field||'',legacy:true,note:'기존 기록입니다. 당시 권한·변경 전후·접속 정보는 기록되지 않았습니다.'});
 }}w.sql.exec("UPDATE audit_config SET v=? WHERE k='legacy_cursor'",String(batch.at(-1)?.id||end));});return (batch.at(-1)?.id||end)<end;
}
export function auditQuery(w,p,limitOverride){
 const terms=['seq<=?'],args=[Number(p.get('snapshot'))||rows(w,'SELECT COALESCE(MAX(seq),0) n FROM audit_events')[0].n];const snapshot=args[0];
 for(const [key,col] of [['users','actor'],['events','kind'],['categories','category'],['roles',"json_extract(data,'$.actor.role')"]]){const vals=(p.get(key)||'').split(',').filter(Boolean).slice(0,100);if(vals.length){terms.push(col+' IN ('+vals.map(()=>'?').join(',')+')');args.push(...vals);}}
 for(const [key,col] of [['result','result'],['risk','risk'],['target','target'],['related','request_id'],['ip',"json_extract(data,'$.ip')"],['department',"json_extract(data,'$.actor.department')"]])if(p.get(key)){terms.push(col+'=?');args.push(clip(p.get(key),500));}
 for(const [k,op,suffix] of [['from','>=','T00:00:00+09:00'],['to','<=','T23:59:59.999+09:00']])if(p.get(k)){if(!/^\d{4}-\d{2}-\d{2}$/.test(p.get(k)))throw Error('날짜 형식이 올바르지 않습니다.');const d=new Date(p.get(k)+suffix);if(!Number.isFinite(+d))throw Error('날짜 형식이 올바르지 않습니다.');terms.push('at'+op+'?');args.push(d.toISOString());}
 if(p.get('q')){terms.push("(json_extract(data,'$.targetName') LIKE ? ESCAPE '\\' OR json_extract(data,'$.actor.name') LIKE ? ESCAPE '\\' OR json_extract(data,'$.actor.email') LIKE ? ESCAPE '\\' OR kind LIKE ? ESCAPE '\\')");const q='%'+clip(p.get('q')).replace(/[\\%_]/g,x=>'\\'+x)+'%';args.push(q,q,q,q);}
 const where=terms.join(' AND '),size=limitOverride||([10,20,50,100].includes(+p.get('size'))?+p.get('size'):20),total=rows(w,'SELECT COUNT(*) n FROM audit_events WHERE '+where,...args)[0].n,pages=Math.max(1,Math.ceil(total/size)),page=Math.min(pages,Math.max(1,Math.floor(+p.get('page')||1))),order=p.get('order')==='asc'?'ASC':'DESC';
 const events=rows(w,'SELECT seq,data FROM audit_events WHERE '+where+' ORDER BY at '+order+',seq '+order+' LIMIT ? OFFSET ?',...args,size,(page-1)*size).map(x=>({...parse(x.data),seq:x.seq}));
 return {events,total,page,pages,size,snapshot};
}
export async function auditRoute(w,req,me){
 const url=new URL(req.url),p=url.searchParams,path=url.pathname,ctx=auditContext(w,req,me);
 if(path==='/api/audit/page'&&req.method==='POST'){
  const b=await req.json(),id=clip(b.id,160);const v=w.get(id);
  if(!/^(item:|project:|partner:)/.test(id)||!v||w.hidden(id,v,me))return reply({error:'항목을 찾을 수 없습니다.'},404);
  const last=(w.auditViews ||=new Map()),key=me+'|'+id,now=Date.now();if(auditPolicy(w).pageViews&&now-(last.get(key)||0)>30000){auditWrite(w,ctx,{...target(w,id,v),kind:'page.view'});last.set(key,now);if(last.size>2000)last.clear();}return reply({ok:true});
 }
 if(!auditAdmin(w,me)){auditWrite(w,ctx,{kind:'security.denied',targetId:'audit',targetName:'감사 로그',result:'denied',risk:'attention'});return reply({error:'감사 로그는 소유자·관리자만 볼 수 있습니다.'},403);}
 const migrating=auditImport(w);
 if(path==='/api/audit/options'&&req.method==='GET'){
  const users=rows(w,"SELECT actor,json_extract(data,'$.actor.name') name,json_extract(data,'$.actor.email') email,json_extract(data,'$.actor.role') role FROM audit_events GROUP BY actor,name,email,role ORDER BY name");const removed=new Set(Object.keys(w.formerUsers()));
  return reply({users:users.map(x=>({...x,deleted:removed.has(x.actor)})),events:rows(w,'SELECT DISTINCT kind,category FROM audit_events ORDER BY category,kind'),departments:rows(w,"SELECT DISTINCT json_extract(data,'$.actor.department') name FROM audit_events WHERE json_extract(data,'$.actor.department')<>''"),policy:auditPolicy(w),owner:w.roles().role(me)==='소유자',migrating});
 }
 if(path==='/api/audit/policy'&&req.method==='POST'){
  if(w.roles().role(me)!=='소유자')return reply({error:'운영 설정은 소유자만 변경할 수 있습니다.'},403);const b=await req.json(),old=auditPolicy(w),next={...old};
  for(const k of ['pageViews','ip','device','changes'])if(typeof b[k]==='boolean')next[k]=b[k];
  if(b.retentionDays!==undefined){if(!Number.isInteger(b.retentionDays)||b.retentionDays<1||b.retentionDays>3650)return reply({error:'보관 기간은 1~3650일입니다.'},400);next.retentionDays=b.retentionDays;}
  w.ctx.storage.transactionSync(()=>{w.sql.exec("UPDATE audit_config SET v=? WHERE k='policy'",JSON.stringify(next));auditWrite(w,ctx,{kind:'admin.policy',targetId:'audit-policy',targetName:'감사 로그 운영 설정',before:old,after:next,risk:'important'});});return reply({policy:next});
 }
 if(path==='/api/audit/event'&&req.method==='GET'){const event=rows(w,'SELECT data FROM audit_events WHERE id=?',p.get('id')||'')[0];return event?reply({event:parse(event.data)}):reply({error:'기록을 찾을 수 없습니다.'},404);}
 if(path==='/api/audit'&&req.method==='GET'){
  if(!p.get('snapshot'))auditWrite(w,ctx,{kind:'admin.view',targetId:'audit',targetName:'감사 로그'});
  try{return reply({...auditQuery(w,p),migrating});}catch(e){return reply({error:e.message},400);}
 }
 if(path==='/api/audit/export'&&req.method==='GET'){
  try{const result=auditQuery(w,p,1000);if(!p.get('snapshot'))auditWrite(w,ctx,{kind:'admin.export',targetId:'audit',targetName:'감사 로그',after:{total:result.total},risk:result.total>1000?'attention':'normal'});return reply({...result,migrating});}catch(e){return reply({error:e.message},400);}
 }
 return reply({error:'지원하지 않는 감사 로그 요청입니다.'},405);
}
export function auditMaintenance(w){if(Date.now()-(w.auditPruned||0)<864e5)return;w.auditPruned=Date.now();const days=auditPolicy(w).retentionDays;w.sql.exec('DELETE FROM audit_events WHERE at<?',new Date(Date.now()-days*864e5).toISOString());}
