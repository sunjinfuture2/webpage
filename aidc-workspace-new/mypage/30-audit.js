/* Administrator audit viewer. All rows, filters and exports are authorized by the server. */
const AUD={filters:{},page:1,size:20,order:'desc',snapshot:0,data:null,options:null,generation:0,selected:null,openCats:new Set()};
const AUD_CATS={page:'페이지',file:'파일',account:'계정 및 접속',permission:'권한 및 공유',workspace:'워크스페이스',database:'데이터베이스·액션',comment:'댓글',admin:'관리자',security:'시스템 및 보안',system:'시스템'};
const AUD_OPS={view:'조회',create:'생성',edit:'수정',property:'속성 수정',rename:'이름 변경',trash:'휴지통 이동',delete:'영구 삭제',restore:'복원',move:'이동',publish:'게시',upload:'업로드',download:'다운로드',login:'로그인',logout:'로그아웃',login_failed:'로그인 실패',profile:'프로필 변경',email:'이메일 변경',role:'역할 변경',assignee:'담당자 변경',deadline:'마감일 변경',status:'진행 상태 변경',priority:'우선순위 변경',complete:'완료 처리',resolve:'해결',reopen:'다시 열기',export:'내보내기',policy:'운영 설정 변경',denied:'접근 거부','auto-purge':'휴지통 자동 정리','logout-other':'다른 기기 로그아웃','delete-members':'멤버 삭제',comment:'댓글 변경',ai:'AI 프로젝트 작업'};
const audLabel=k=>{const [cat,...rest]=String(k||'').split('.');return (AUD_CATS[cat]||cat)+' '+(AUD_OPS[rest.join('.')]||rest.join('.'));};
const audTime=s=>{try{return new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date(s))+' KST';}catch{return s||'';}};
const audRole=r=>r==='소유자'?'최고관리자':r==='멤버'?'일반 멤버':r||'권한 기록 없음';
const audRoleClass=r=>({'소유자':'owner','관리자':'admin','멤버':'member','게스트':'guest','시스템':'system'}[r]||'unknown');
const audResult=r=>({success:'성공',failure:'실패',denied:'접근 거부'}[r]||r);
const audRisk=r=>({normal:'일반',attention:'주의',important:'중요'}[r]||r);
const audParams=(all=false)=>{const p=new URLSearchParams(all?{}:AUD.filters);p.set('size',AUD.size);p.set('page',AUD.page);p.set('order',AUD.order);if(!all&&AUD.snapshot)p.set('snapshot',AUD.snapshot);return p;};
async function audApi(path,options){const r=await apiFetch(path,options);const d=await r.json();if(!r.ok)throw Error(d.error||'감사 기록을 가져오지 못했습니다.');return d;}
function audCopyData(e){return JSON.stringify({...e,발생일시:audTime(e.at)},null,2);}
async function audCopy(e){try{await navigator.clipboard.writeText(audCopyData(e));toast('로그를 복사했습니다.');}catch{toast('클립보드에 복사할 수 없습니다.');}}
function audRange(name){
 const now=new Date(Date.now()+9*3600e3),day=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())),fmt=d=>d.toISOString().slice(0,10);let from=new Date(day),to=new Date(day);
 if(name==='all')return {from:'',to:''};
 if(name==='yesterday'){from.setUTCDate(from.getUTCDate()-1);to=new Date(from);}
 else if(/^\d+$/.test(name))from.setUTCDate(from.getUTCDate()-(+name-1));
 else if(name==='week')from.setUTCDate(from.getUTCDate()-((from.getUTCDay()+6)%7));
 else if(name==='month')from.setUTCDate(1);
 else if(name==='lastmonth'){from.setUTCDate(1);to=new Date(from-1);from.setUTCMonth(from.getUTCMonth()-1);}
 return {from:fmt(from),to:fmt(to)};
}
const auditBaseRender=renderPaneBase;
renderPaneBase=function(pane){if(pane==='audit'){audRender();return;}AUD.generation++;auditBaseRender(pane);};
/* ---------- the looks (fifty-third round) ----------
   Owner, 2026-12-01: "설정에 감사로그 디자인을 우리 디자인 톤앤매너에 맞게 필터, 검색창 등등 수정하고, 본문쪽도 지금 가시성떨어지니까
   우리 디자인법칙에 맞게 보여지게 해줘." The pane is drawn with the my page's own parts (.mpp, .mp-hd, .mp-desc, .mp-tools, .mp-sel,
   .mp-btn, .mp-tbl and the tables' common paint) like 휴지통 and 내 활동 beside it; what the my page has no part for (the filters'
   lists, the tags of the conditions, the event's sheet, the two windows) is in mypage/audit.css in the same measures. Nothing
   about what is asked of the server changed: the same filters, the same requests, the same export. */
const AUD_IC={info:'<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M8 7.3v4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="4.9" r=".9" fill="currentColor"/></svg>',
 refresh:'<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.3 8a5.3 5.3 0 1 1-1.7-3.9M13.5 2.5v3h-3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 sort:'<svg class="aud-sort" width="8" height="9" viewBox="0 0 8 9" aria-hidden="true"><path d="M4 .8v7M1.2 5.2 4 8l2.8-2.8" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
const AUD_RANGES=[['all','전체 기간'],['today','오늘'],['yesterday','어제'],['7','최근 7일'],['30','최근 30일'],['90','최근 90일'],['365','최근 365일'],['week','이번 주'],['month','이번 달'],['lastmonth','지난달']];
const audChev=()=>svg('i-chev-d',9,4.6), audX=n=>svg('i-x',n,n);
// the day as every date of the site is written (dateDot) and the time beside it, both in Korean time
const audWhen=s=>{try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(new Date(s)).map(x=>[x.type,x.value]));return {d:dateDot(`${p.year}-${p.month}-${p.day}`),t:`${p.hour==='24'?'00':p.hour}:${p.minute}:${p.second}`};}catch{return {d:s||'',t:''};}};
const audAv=a=>a&&a.avatar?`<span class="avatar pic aud-av" style="background-image:url(/api/file/${encodeURIComponent(a.avatar)}?inline=1)"></span>`:'<span class="avatar aud-av"></span>';
const audList=k=>(AUD.filters[k]||'').split(',').filter(Boolean);
// the sheet of an event and the two windows stay where the member looks while the list is long: they hang from a line that sticks to
// the top of the pane and are as tall as the pane (--aud-h)
const audPin=()=>{const r=$('#mbody');if(r)r.style.setProperty('--aud-h',r.clientHeight+'px');};
function audRender(){
 const root=$('#mbody');if(!root)return;
 if(!['소유자','관리자'].includes(roleOf(sharedUser))){root.innerHTML='<div class="pane on"><div class="mpp aud-wrap"><div class="mp-hd"><h2>감사 로그</h2></div><div class="mp-none">소유자·관리자만 조회할 수 있습니다.</div></div></div>';return;}
 const F=AUD.filters, opts=(list,cur)=>list.map(([v,t])=>`<option value="${v}" ${(cur||'')===v?'selected':''}>${t}</option>`).join(''), drop=(k,name,body)=>`<details class="aud-drop" data-aud-drop="${k}"><summary class="mp-sel"><span data-aud-sum="${k}">${name}</span>${audChev()}</summary><div class="aud-pop ${k}">${body}</div></details>`;
 root.innerHTML=`<div class="pane on aud-pane"><div id="aud-side" class="aud-pin"></div><div id="aud-dialog" class="aud-pin"></div><section class="mpp aud-wrap" data-key="settings.audit">
 <div class="mp-hd"><h2>감사 로그</h2><span class="cnt" id="aud-total"></span><span class="sp"></span><button type="button" class="mp-btn sec" data-aud="policy" ${roleOf(sharedUser)==='소유자'?'':'hidden'}>운영 설정</button><button type="button" class="mp-btn" data-aud="export">내보내기</button></div>
 <div class="mp-desc">워크스페이스에서 발생한 사용자 활동 및 변경 이력을 확인하고 내보낼 수 있습니다.</div>
 <div class="mp-tools aud-toolbar">
 ${drop('date','날짜',`<div class="aud-presets">${AUD_RANGES.map(([v,t])=>`<button type="button" data-aud-range="${v}">${t}</button>`).join('')}</div><div class="aud-cap">직접 지정</div><div class="aud-dates"><input type="date" class="mp-sel" id="aud-from" aria-label="시작일" value="${esc(F.from||'')}"><i>~</i><input type="date" class="mp-sel" id="aud-to" aria-label="종료일" value="${esc(F.to||'')}"></div><div class="aud-pf"><button type="button" class="mp-btn sm" data-aud="dates">적용</button></div>`)}
 ${drop('users','사용자',`<input type="search" class="mp-q" id="aud-user-q" placeholder="이름 또는 이메일 검색"><div class="aud-cap">권한</div><div id="aud-role-options"></div><div class="aud-cap">사용자</div><label class="aud-ck"><input type="checkbox" data-aud-all="users"><span>전체 사용자</span></label><div id="aud-user-options"><p class="aud-wait">불러오는 중…</p></div>`)}
 ${drop('events','이벤트',`<input type="search" class="mp-q" id="aud-event-q" placeholder="이벤트 검색"><label class="aud-ck"><input type="checkbox" data-aud-all="events"><span>모든 이벤트</span></label><div id="aud-event-options"><p class="aud-wait">불러오는 중…</p></div>`)}
 ${drop('more','추가 필터',`<label class="aud-fl"><span>페이지·파일 ID</span><input class="mp-sel" data-aud-filter="target" value="${esc(F.target||'')}" placeholder="상세 정보의 대상 ID"></label><label class="aud-fl"><span>부서</span><select class="mp-sel" data-aud-filter="department" id="aud-dept"><option value="">전체 부서</option></select></label><label class="aud-fl"><span>처리 결과</span><select class="mp-sel" data-aud-filter="result">${opts([['','전체'],['success','성공'],['failure','실패'],['denied','접근 거부']],F.result)}</select></label><label class="aud-fl"><span>위험도</span><select class="mp-sel" data-aud-filter="risk">${opts([['','전체'],['normal','일반'],['attention','주의'],['important','중요']],F.risk)}</select></label><label class="aud-fl"><span>접속 IP</span><input class="mp-sel" data-aud-filter="ip" value="${esc(F.ip||'')}" placeholder="예: 10.0.0.1"></label>`)}
 <label class="aud-q">${svg('i-search',12,12)}<input type="search" id="aud-q" value="${esc(F.q||'')}" placeholder="페이지·파일·사용자 검색" aria-label="감사 로그 검색"><button type="button" class="aud-qx" data-aud="clear-q" title="검색어 지우기" aria-label="검색어 지우기" ${F.q?'':'hidden'}>${audX(8)}</button></label>
 <span class="sp"></span><button type="button" class="mp-link" id="aud-reset" data-aud="reset" hidden>필터 초기화</button><button type="button" class="aud-icb" data-aud="refresh" title="최신 기록 불러오기" aria-label="새로고침">${AUD_IC.refresh}</button></div>
 <div id="aud-active" class="aud-active" hidden></div><div id="aud-status" class="aud-status" role="status"></div>
 <div class="mp-tbl aud-table"><div class="hd aud-tr"><span>사용자</span><span>이벤트</span><span>대상</span><span>결과</span><button type="button" class="sorted ${AUD.order==='asc'?'asc':''}" data-aud="sort" title="정렬 순서 바꾸기 (최신순 · 오래된순)"><em>일시</em>${AUD_IC.sort}</button><span></span></div><div id="aud-rows"></div></div>
 <div class="aud-footer"><select class="mp-sel" id="aud-size" aria-label="한 쪽에 표시할 수">${[10,20,50,100].map(n=>`<option value="${n}" ${n===AUD.size?'selected':''}>${n}개씩</option>`).join('')}</select><nav id="aud-pages" aria-label="감사 로그 페이지"></nav></div></section></div>`;
 audBind(root);audPin();audChips();AUD.snapshot=0;audOptions();audLoad();
}
async function audOptions(){try{const d=await audApi('/api/audit/options');AUD.options=d;if(!$('#aud-user-options'))return;audOptionRows();audChips();}catch(e){const el=$('#aud-status');if(el)el.textContent=e.message;}}
function audOptionRows(){
 const o=AUD.options;if(!o||!$('#aud-user-options'))return;
 const ck=(attr,on,body)=>`<label class="aud-ck"><input type="checkbox" ${attr} ${on?'checked':''}>${body}</label>`;
 const roles=['소유자','관리자','멤버','게스트','시스템'];$('#aud-role-options').innerHTML=roles.map(r=>ck(`data-aud-choice="roles" value="${r}"`,audList('roles').includes(r),`<span>${audRole(r)}</span>`)).join('');
 const users=new Map();for(const u of o.users){const old=users.get(u.actor);users.set(u.actor,{...u,email:u.email||old?.email||'',role:u.role||old?.role||''});}
 const uq=($('#aud-user-q')?.value||'').toLowerCase();$('#aud-user-options').innerHTML=[...users.values()].filter(u=>(u.name+' '+u.email+' '+u.actor).toLowerCase().includes(uq)).map(u=>ck(`data-aud-choice="users" value="${esc(u.actor)}"`,audList('users').includes(u.actor),`<span class="u"><b>${esc(u.name||u.actor)}</b><i class="tag">${esc(u.deleted?'삭제된 사용자':audRole(u.role))}</i>${u.email?`<small>${esc(u.email)}</small>`:''}</span>`)).join('')||'<p class="aud-wait">일치하는 사용자가 없습니다.</p>';
 const eq=($('#aud-event-q')?.value||'').toLowerCase(), picked=audList('events');$('#aud-event-options').innerHTML=Object.entries(AUD_CATS).map(([c,t])=>{const events=o.events.filter(e=>e.category===c&&audLabel(e.kind).toLowerCase().includes(eq));if(!events.length)return '';const on=!!eq||AUD.openCats.has(c);return `<div class="aud-grp ${on?'open':''}" data-c="${c}"><div class="gh"><button type="button" class="aud-tw" data-aud-fold="${c}" aria-expanded="${on}" title="${t} 이벤트 펴기 · 접기" aria-label="${t} 이벤트 펴기 · 접기">${svg('i-chev-r',4.6,9)}</button>${ck(`data-aud-category="${c}"`,events.every(e=>picked.includes(e.kind)),`<span>${t}</span>`)}<em>${events.length}</em></div><div class="kids">${events.map(e=>ck(`data-aud-choice="events" value="${esc(e.kind)}"`,picked.includes(e.kind),`<span>${esc(audLabel(e.kind))}</span>`)).join('')}</div></div>`;}).join('')||'<p class="aud-wait">일치하는 이벤트가 없습니다.</p>';
 const dept=$('#aud-dept');if(dept){dept.innerHTML='<option value="">전체 부서</option>'+o.departments.map(d=>`<option ${AUD.filters.department===d.name?'selected':''}>${esc(d.name)}</option>`).join('');}
 document.querySelectorAll('[data-aud-all]').forEach(el=>el.checked=el.dataset.audAll==='users'?!AUD.filters.users&&!AUD.filters.roles:!AUD.filters[el.dataset.audAll]);
}
// what is asked for now, said twice: on the four pickers (a picker that holds a condition is dark and names it) and as tags below
// them, each with an x that takes that one condition away (the page's rule for filters: they show as tags)
function audChips(){
 const F=AUD.filters, o=AUD.options, sum=(k,txt,on)=>{const el=document.querySelector(`[data-aud-sum="${k}"]`);if(!el)return;el.textContent=txt;el.closest('summary').classList.toggle('set',!!on);};
 const day=(a,b)=>a===b?dateDot(a):`${a?dateDot(a):'처음'} ~ ${b?dateDot(b):'현재'}`, preset=AUD_RANGES.find(([v])=>{if(v==='all')return false;const r=audRange(v);return r.from===(F.from||'')&&r.to===(F.to||'');});
 const range=F.from||F.to?day(F.from||'',F.to||''):'', users=audList('users'), roles=audList('roles'), events=audList('events'), more=['target','department','result','risk','ip'].filter(k=>F[k]);
 sum('date',range?(preset?preset[1]:range):'날짜',range);sum('users',users.length+roles.length?`사용자 ${users.length+roles.length}`:'사용자',users.length+roles.length);sum('events',events.length?`이벤트 ${events.length}`:'이벤트',events.length);sum('more',more.length?`추가 필터 ${more.length}`:'추가 필터',more.length);
 document.querySelectorAll('[data-aud-range]').forEach(b=>b.classList.toggle('on',!!range&&!!preset&&b.dataset.audRange===preset[0]));
 const nameOf=id=>{const u=o&&o.users.find(x=>x.actor===id);return (u&&u.name)||id;}, few=(list,say,unit)=>list.length>2?`${say(list[0])} 외 ${list.length-1}${unit}`:list.map(say).join(', ');
 const tags=[], tag=(k,cap,val)=>tags.push(`<span class="aud-tag"><i>${cap}</i><b>${esc(val)}</b><button type="button" data-aud-clear="${k}" title="이 조건 지우기" aria-label="${cap} 조건 지우기">${audX(7)}</button></span>`);
 if(range)tag('date','기간',preset?`${preset[1]} (${range})`:range);
 if(roles.length)tag('roles','권한',roles.map(audRole).join(', '));
 if(users.length)tag('users','사용자',few(users,nameOf,'명'));
 if(events.length)tag('events','이벤트',few(events,audLabel,'개'));
 if(F.target)tag('target','대상 ID',F.target);if(F.department)tag('department','부서',F.department);if(F.result)tag('result','처리 결과',audResult(F.result));if(F.risk)tag('risk','위험도',audRisk(F.risk));if(F.ip)tag('ip','접속 IP',F.ip);
 if(F.q)tag('q','검색',F.q);if(F.related)tag('related','관련 활동',String(F.related).slice(0,8)+'…');
 const box=$('#aud-active');if(box){box.innerHTML=tags.join('');box.hidden=!tags.length;}
 const rs=$('#aud-reset');if(rs)rs.hidden=!tags.length;
 const qx=document.querySelector('[data-aud="clear-q"]'), q=$('#aud-q');if(qx&&q)qx.hidden=!q.value;
}
// Esc closes what is open on top in this pane — a window, the sheet of an event, a filter's list — before the my page's own Esc
// closes the whole settings window (that one listens on the document; this one stands before it)
function audEsc(e){if(e.key!=='Escape')return;const root=document.querySelector('#mbody');if(!root||!root.querySelector('.aud-wrap'))return;
 const dlg=root.querySelector('#aud-dialog'), side=root.querySelector('#aud-side'), drop=root.querySelector('.aud-drop[open]');
 if(dlg&&dlg.firstChild)dlg.innerHTML='';else if(drop){drop.open=false;const s=drop.querySelector('summary');if(s)s.focus();}else if(side&&side.firstChild)side.innerHTML='';else return;
 e.stopImmediatePropagation();e.preventDefault();}
window.addEventListener('keydown',audEsc,true);
function audFilter(k,v){if(v)AUD.filters[k]=v;else delete AUD.filters[k];AUD.page=1;AUD.snapshot=0;audChips();audLoad();}
function audBind(root){
 let timer;root.oninput=e=>{if(e.target.id==='aud-user-q'||e.target.id==='aud-event-q'){audOptionRows();return;}if(e.target.id==='aud-q'){clearTimeout(timer);const value=e.target.value, qx=root.querySelector('[data-aud="clear-q"]');if(qx)qx.hidden=!value;timer=setTimeout(()=>audFilter('q',value.trim()),250);}};
 root.onchange=e=>{const t=e.target;if(t.dataset.audFilter){audFilter(t.dataset.audFilter,t.value);return;}if(t.id==='aud-size'){AUD.size=+t.value;AUD.page=1;audLoad();return;}
 if(t.dataset.audChoice){const k=t.dataset.audChoice,set=new Set(audList(k));t.checked?set.add(t.value):set.delete(t.value);audFilter(k,[...set].join(','));audOptionRows();}
 if(t.dataset.audAll){audFilter(t.dataset.audAll,'');if(t.dataset.audAll==='users')audFilter('roles','');audOptionRows();}
 if(t.dataset.audCategory){const set=new Set(audList('events'));AUD.options.events.filter(x=>x.category===t.dataset.audCategory).forEach(x=>t.checked?set.add(x.kind):set.delete(x.kind));audFilter('events',[...set].join(','));audOptionRows();}};
 // one list of a filter is open at a time; a press anywhere else in the pane closes it (Esc: audEsc below)
 root.onclick=async e=>{const at=e.target.closest('.aud-drop');root.querySelectorAll('.aud-drop[open]').forEach(d=>{if(d!==at)d.open=false;});
 const t=e.target.closest('button,[data-aud-event]');if(!t)return;
 if(t.dataset.audFold){const c=t.dataset.audFold, on=!AUD.openCats.has(c);on?AUD.openCats.add(c):AUD.openCats.delete(c);t.closest('.aud-grp').classList.toggle('open',on);t.setAttribute('aria-expanded',on);return;}
 if(t.dataset.audRange){const d=audRange(t.dataset.audRange);Object.assign(AUD.filters,d);if(!d.from)delete AUD.filters.from;if(!d.to)delete AUD.filters.to;AUD.page=1;AUD.snapshot=0;$('#aud-from').value=d.from;$('#aud-to').value=d.to;t.closest('details').open=false;audChips();audLoad();return;}
 if(t.dataset.audClear){const k=t.dataset.audClear;if(k==='date'){delete AUD.filters.from;delete AUD.filters.to;$('#aud-from').value='';$('#aud-to').value='';}else delete AUD.filters[k];
  const f=root.querySelector(`[data-aud-filter="${k}"]`);if(f)f.value='';if(k==='q')$('#aud-q').value='';AUD.page=1;AUD.snapshot=0;audOptionRows();audChips();audLoad();return;}
 if(t.dataset.audPage){AUD.page=+t.dataset.audPage;audLoad();return;}
 if(t.dataset.audTarget){const id=t.dataset.audTarget;if(id.startsWith('project:')){closeModal();go(id);}else{const key=id.replace(/^(item:|partner:)/,'');if(typeof panelExists==='function'&&!panelExists(key)){toast('삭제되었거나 볼 수 없는 항목입니다.');return;}closeModal();openPanel(key);}return;}
 if(t.dataset.audCopy){const ev=AUD.data?.events.find(x=>x.id===t.dataset.audCopy)||AUD.selected;if(ev)audCopy(ev);return;}
 if(t.dataset.audRelated){audFilter('related',t.dataset.audRelated);$('#aud-side').innerHTML='';return;}
 if(t.dataset.audEvent){const ev=AUD.data?.events.find(x=>x.id===t.dataset.audEvent);if(ev)audDetails(ev);return;}
 const k=t.dataset.aud;if(k==='dates'){const from=$('#aud-from').value,to=$('#aud-to').value;if(from&&to&&from>to){$('#aud-status').textContent='시작일은 종료일보다 늦을 수 없습니다.';return;}Object.assign(AUD.filters,{from,to});if(!from)delete AUD.filters.from;if(!to)delete AUD.filters.to;AUD.page=1;AUD.snapshot=0;t.closest('details').open=false;audChips();audLoad();}
 else if(k==='reset'){AUD.filters={};AUD.page=1;audRender();}
 else if(k==='clear-q'){const q=$('#aud-q');q.value='';q.focus();audFilter('q','');}
 else if(k==='refresh'){AUD.snapshot=0;audLoad();audOptions();}
 else if(k==='sort'){AUD.order=AUD.order==='desc'?'asc':'desc';AUD.page=1;t.classList.toggle('asc',AUD.order==='asc');audLoad();}
 else if(k==='close-side'){$('#aud-side').innerHTML='';}
 else if(k==='export')audExportDialog();else if(k==='close-dialog')$('#aud-dialog').innerHTML='';else if(k==='do-export')await audExport(t);else if(k==='policy')audPolicyDialog();else if(k==='save-policy')await audSavePolicy(t);
 };
}
// the pages as every list of the site turns them: the first and the last, one back and one on, the numbers ten at a time
function audPager(cur,total){ const [from,to]=schPageRange(cur,total), arr=turn=>svg('i-pg-arr',3.7,6.5,turn?'transform:rotate(180deg)':''), dbl=back=>`<span class="dbl"${back?' style="transform:rotate(180deg)"':''}>${arr()}${arr()}</span>`;
 let p=`<div class="pager"><button type="button" class="arr ends" data-aud-page="1" title="처음" aria-label="처음 쪽" ${cur<=1?'disabled':''}>${dbl(true)}</button><button type="button" class="arr" data-aud-page="${cur-1}" title="이전" aria-label="이전 쪽" ${cur<=1?'disabled':''}>${arr(true)}</button>`;
 for(let i=from;i<=to;i++)p+=`<button type="button" data-aud-page="${i}" class="${i===cur?'cur':''}" ${i===cur?'aria-current="page"':''}>${i}</button>`;
 return p+`<button type="button" class="arr" data-aud-page="${cur+1}" title="다음" aria-label="다음 쪽" ${cur>=total?'disabled':''}>${arr()}</button><button type="button" class="arr ends" data-aud-page="${total}" title="마지막" aria-label="마지막 쪽" ${cur>=total?'disabled':''}>${dbl(false)}</button></div>`; }
const audMarks=e=>`${e.result&&e.result!=='success'?`<span class="aud-warn">${esc(audResult(e.result))}</span>`:''}${e.risk&&e.risk!=='normal'?`<span class="aud-risk ${esc(e.risk)}">${esc(audRisk(e.risk))}</span>`:''}`;
async function audLoad(){
 const gen=++AUD.generation,status=$('#aud-status');if(!status)return;status.textContent='불러오는 중…';
 try{const data=await audApi('/api/audit?'+audParams());if(gen!==AUD.generation||!$('#aud-rows'))return;AUD.data=data;AUD.page=data.page;AUD.snapshot=data.snapshot;
 const gone=id=>AUD.options?.users.some(u=>u.actor===id&&u.deleted);
 $('#aud-rows').innerHTML=data.events.length?data.events.map(e=>{const w=audWhen(e.at), id=esc(e.id);return `<div class="rw aud-tr" data-aud-event="${id}">
 <div class="aud-user">${audAv(e.actor)}<div><p><b>${esc(e.actor.name||e.actor.id)}</b><i class="tag">${esc(audRole(e.actor.role))}</i>${gone(e.actor.id)?'<i class="tag gone">삭제된 사용자</i>':''}</p>${e.actor.email?`<small>${esc(e.actor.email)}</small>`:''}</div></div>
 <div class="aud-event"><button type="button" data-aud-event="${id}">${esc(audLabel(e.kind))}</button>${e.field?`<small>${esc(e.field)}</small>`:''}</div>
 <div class="aud-tg">${e.targetName?(/^(item:|project:|partner:)/.test(e.targetId)?`<button type="button" class="aud-target" data-aud-target="${esc(e.targetId)}" title="${esc(e.targetName)} 열기">${esc(e.targetName)}</button>`:`<span title="${esc(e.targetName)}">${esc(e.targetName)}</span>`):'<span class="aud-nil">-</span>'}</div>
 <div class="aud-res">${e.result&&e.result!=='success'?`<span class="aud-warn">${esc(audResult(e.result))}</span>`:'<span class="aud-ok">성공</span>'}${e.risk&&e.risk!=='normal'?`<span class="aud-risk ${esc(e.risk)}">${esc(audRisk(e.risk))}</span>`:''}</div>
 <time datetime="${esc(e.at)}" title="${esc(audTime(e.at))}"><b>${esc(w.d)}</b><span>${esc(w.t)}</span></time>
 <div class="aud-actions"><button type="button" data-aud-event="${id}" title="상세 정보" aria-label="상세 정보">${AUD_IC.info}</button><button type="button" data-aud-copy="${id}" title="로그 복사" aria-label="로그 복사">${svg('i-copy',14,14)}</button><button type="button" data-aud-related="${esc(e.requestId)}" title="관련 활동" aria-label="관련 활동">${svg('i-ext',10,10)}</button></div></div>`;}).join(''):'<div class="none">조건에 해당하는 활동 기록이 없습니다.</div>';
 $('#aud-total').textContent=data.total.toLocaleString()+'건';
 $('#aud-pages').innerHTML=data.events.length?audPager(data.page,Math.max(1,data.pages)):'';
 audChips();
 status.textContent=data.migrating?'기존 감사 기록을 정리하고 있습니다. 잠시 후 목록이 갱신됩니다.':'';
 if(data.migrating)setTimeout(()=>{if(gen===AUD.generation&&$('#aud-rows')){AUD.snapshot=0;audLoad();audOptions();}},700);
 }catch(e){if(gen===AUD.generation&&$('#aud-status'))$('#aud-status').textContent=e.message;}
}
// the sheet of one event: what happened first, then who, on what, what changed and from where — every value the list of before, in
// groups; a value nobody recorded is light grey (the panels' rule for an empty value)
function audDetails(e){AUD.selected=e;const val=v=>v===undefined||v===null||v===''?'<span class="aud-nil">기록 없음</span>':typeof v==='object'?`<pre>${esc(JSON.stringify(v,null,2))}</pre>`:esc(String(v)), w=audWhen(e.at);
 const groups=[['이벤트',[['이벤트',audLabel(e.kind)],['발생 시간',audTime(e.at)],['처리 결과',audResult(e.result)],['위험도',audRisk(e.risk)],['Event ID',e.id],['관련 이벤트 ID',e.requestId]]],
  ['사용자',[['사용자 이름',e.actor.name],['User ID',e.actor.id],['이메일',e.actor.email],['당시 권한',e.actor.role?audRole(e.actor.role):''],['당시 부서',e.actor.department]]],
  ['대상',[['대상 이름',e.targetName],['대상 ID',e.targetId],['대상 경로',e.path],['공개 범위',e.visibility]]],
  ['변경 내용',[['변경 항목',e.field],['변경 전',e.before],['변경 후',e.after]]],
  ['접속 환경',[['접속 IP',e.ip],['브라우저',e.browser],['운영체제',e.os]]]];
 audPin();$('#aud-side').innerHTML=`<aside class="aud-detail" role="dialog" aria-label="이벤트 상세 정보"><header><h3>이벤트 상세 정보</h3><button type="button" class="aud-x" data-aud="close-side" aria-label="상세 정보 닫기">${audX(11)}</button></header>
 <div class="aud-dh"><h4>${esc(audLabel(e.kind))}${e.field?`<small>${esc(e.field)}</small>`:''}</h4><p>${audMarks(e)}<span>${esc(w.d)}</span><span>${esc(w.t)}</span><span>${esc(e.actor.name||e.actor.id||'')}</span></p>${e.note?`<p class="aud-note">${esc(e.note)}</p>`:''}</div>
 ${groups.map(([g,rows])=>`<h5>${g}</h5><dl>${rows.map(([k,v])=>`<dt>${k}</dt><dd>${val(v)}</dd>`).join('')}</dl>`).join('')}
 <footer><button type="button" class="mp-btn sec" data-aud-copy="${esc(e.id)}">로그 복사</button><button type="button" class="mp-btn sec" data-aud-related="${esc(e.requestId)}">관련 활동 보기</button></footer></aside>`;$('#aud-side button').focus({preventScroll:true});}
const audSeg=(name,list)=>`<div class="aud-seg" role="radiogroup">${list.map(([v,t],i)=>`<label><input type="radio" name="${name}" value="${v}" ${i?'':'checked'}><span>${t}</span></label>`).join('')}</div>`;
function audExportDialog(){audPin();$('#aud-dialog').innerHTML=`<div class="aud-shade"><section class="aud-modal" role="dialog" aria-modal="true" aria-label="감사 로그 내보내기"><header><h3>감사 로그 내보내기</h3><button type="button" class="aud-x" data-aud="close-dialog" aria-label="닫기">${audX(11)}</button></header><fieldset><legend>내보내기 범위</legend>${audSeg('aud-scope',[['filtered','현재 필터가 적용된 로그'],['all','전체 로그']])}</fieldset><fieldset><legend>파일 형식</legend>${audSeg('aud-format',[['CSV','CSV'],['XLSX','XLSX'],['JSON','JSON']])}</fieldset><fieldset><legend>포함 정보</legend><div class="aud-cks">${[['user','사용자 정보'],['event','이벤트 정보'],['time','발생 일시'],['changes','변경 전·후 정보'],['device','접속 IP 및 기기 정보']].map(([v,t])=>`<label class="aud-ck"><input type="checkbox" name="aud-fields" value="${v}" ${v==='device'?'':'checked'}><span>${t}</span></label>`).join('')}</div></fieldset><p class="aud-export-status" role="status"></p><footer><button type="button" class="mp-btn sec" data-aud="close-dialog">취소</button><button type="button" class="mp-btn" data-aud="do-export">내보내기</button></footer></section></div>`;$('#aud-dialog input').focus();}
function audExportObject(e,groups){const o={};if(groups.includes('user'))Object.assign(o,{'사용자 ID':e.actor.id,'사용자':e.actor.name,'이메일':e.actor.email,'당시 권한':audRole(e.actor.role),'부서':e.actor.department});if(groups.includes('event'))Object.assign(o,{'Event ID':e.id,'이벤트':audLabel(e.kind),'대상 ID':e.targetId,'대상':e.targetName,'경로':e.path,'처리 결과':audResult(e.result),'위험도':audRisk(e.risk),'관련 이벤트 ID':e.requestId});if(groups.includes('time'))o['발생 일시(KST)']=audTime(e.at);if(groups.includes('changes'))Object.assign(o,{'변경 항목':e.field,'변경 전':e.before??'','변경 후':e.after??''});if(groups.includes('device'))Object.assign(o,{'접속 IP':e.ip,'브라우저':e.browser,'운영체제':e.os});return o;}
async function audExport(btn){
 const modal=btn.closest('.aud-modal'),status=$('.aud-export-status',modal),groups=[...modal.querySelectorAll('[name="aud-fields"]:checked')].map(x=>x.value);if(!groups.length){status.textContent='포함 정보를 하나 이상 선택하세요.';return;}
 btn.disabled=true;try{const all=modal.querySelector('[name="aud-scope"]:checked').value==='all',format=modal.querySelector('[name="aud-format"]:checked').value,p=audParams(all);p.delete('snapshot');p.set('page','1');let data,events=[];
 do{data=await audApi('/api/audit/export?'+p);if(data.migrating)throw Error('기존 기록 정리가 끝난 뒤 다시 내보내 주세요.');events.push(...data.events);p.set('snapshot',data.snapshot);p.set('page',data.page+1);status.textContent=events.length.toLocaleString()+' / '+data.total.toLocaleString()+'건';if(!modal.isConnected)return;}while(data.page<data.pages);
 const records=events.map(e=>audExportObject(e,groups));let blob;
 if(format==='JSON')blob=new Blob([JSON.stringify(records,null,2)],{type:'application/json'});
 else if(format==='CSV'){const headers=Object.keys(records[0]||audExportObject({actor:{},kind:'',result:'',risk:''},groups));const cell=v=>{let s=typeof v==='object'?JSON.stringify(v):String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};blob=new Blob(['\uFEFF'+[headers.map(cell).join(','),...records.map(r=>headers.map(k=>cell(r[k])).join(','))].join('\r\n')],{type:'text/csv;charset=utf-8'});}
 else{if(!window.AIDCAuditXlsx)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/audit-export.js?v=1';s.onload=resolve;s.onerror=()=>reject(Error('엑셀 내보내기 모듈을 불러오지 못했습니다.'));document.head.appendChild(s);});blob=await window.AIDCAuditXlsx(records);}
 const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='감사로그_'+new Date().toISOString().slice(0,10)+'.'+format.toLowerCase();a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent=records.length.toLocaleString()+'건을 내보냈습니다.';
 }catch(e){status.textContent=e.message;}finally{btn.disabled=false;}
}
function audPolicyDialog(){const policy=AUD.options?.policy||{};audPin();$('#aud-dialog').innerHTML=`<div class="aud-shade"><section class="aud-modal" role="dialog" aria-modal="true" aria-label="감사 로그 운영 설정"><header><h3>감사 로그 운영 설정</h3><button type="button" class="aud-x" data-aud="close-dialog" aria-label="닫기">${audX(11)}</button></header><p class="aud-note">핵심 변경·다운로드·권한·로그인 기록은 항상 활성화됩니다.</p><div class="aud-rows">${[['pageViews','페이지 조회 기록'],['ip','접속 IP 기록'],['device','브라우저·OS 기록'],['changes','변경 전·후 기록']].map(([k,t])=>`<label class="aud-row"><b>${t}</b><input type="checkbox" class="aud-sw" data-aud-policy="${k}" ${policy[k]!==false?'checked':''}></label>`).join('')}<label class="aud-row"><span><b>로그 보관 기간</b><small>기간을 줄이면 만료된 감사 기록은 정기 정리 시 복구할 수 없게 삭제됩니다.</small></span><span class="aud-days"><input id="aud-retention" class="mp-sel" type="number" min="1" max="3650" value="${policy.retentionDays||365}" list="aud-retention-options" aria-label="로그 보관 기간(일)">일<datalist id="aud-retention-options"><option value="90"><option value="180"><option value="365"></datalist></span></label></div><p role="status" id="aud-policy-status"></p><footer><button type="button" class="mp-btn sec" data-aud="close-dialog">취소</button><button type="button" data-aud="save-policy" class="mp-btn">저장</button></footer></section></div>`;}
async function audSavePolicy(btn){const b={retentionDays:+$('#aud-retention').value};document.querySelectorAll('[data-aud-policy]').forEach(x=>b[x.dataset.audPolicy]=x.checked);if(!Number.isInteger(b.retentionDays)||b.retentionDays<1||b.retentionDays>3650){$('#aud-policy-status').textContent='1~3650일을 입력하세요.';return;}if(b.retentionDays<(AUD.options?.policy?.retentionDays||365)&&!window.confirm('보관 기간을 줄이면 만료된 감사 기록이 정리됩니다. 변경하시겠습니까?'))return;btn.disabled=true;try{const d=await audApi('/api/audit/policy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});AUD.options.policy=d.policy;$('#aud-policy-status').textContent='저장됨';}catch(e){$('#aud-policy-status').textContent=e.message;}finally{btn.disabled=false;}}
// Page opening reports only an ID. The server checks access, resolves names and deduplicates views.
function audReportPage(){const id=S.panel||S.full||(typeof pageKey==='function'?pageKey():'');if(!id||!sharedUser)return;const key=id.startsWith('project:')?id:(typeof item==='function'&&item(id))?'item:'+id:'';if(key)apiFetch('/api/audit/page',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:key})}).catch(()=>{});}
const audOpenPanel=openPanel;openPanel=function(...args){const r=audOpenPanel.apply(this,args);Promise.resolve(r).then(audReportPage).catch(()=>{});return r;};
const audAfterNav=afterNav;afterNav=function(...args){const r=audAfterNav.apply(this,args);audReportPage();return r;};
