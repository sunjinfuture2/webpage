// 자료실 (fifty-seventh round, owner 2026-12-10): "리서치랑 자료실에 있는 문서목록을 합칠거야. 이름은 자료실, 지금 리서치에 있는
// 것들은 전부 다 기타 탭에 넣어줘. 참고 사이트는 넣지 말고 만들되 카드뉴스랑 리스트형태로 보이게 하는건 그대로 … 그 외 기본적인
// 레이아웃은 자료실 처럼" — and, of the two columns 상태 · 구분: "그건 기타 칸에만".
//  - The section that was 리서치 (main page and project pages) is 자료실: the archive's kinds as tabs (the + above the tab, the tab
//    menu), a search box, cards or a table (the switch of 리서치: `aidc-view`.res), the table with the archive's column menus and
//    tags. schDocSecHtml draws it; researchSecHtml (original.html) hands over to it on the combined page.
//  - What was 리서치 is listed in the tab 기타 (schDocEtc: the tab of that name, else the last one) before that tab's own documents.
//    Nothing in the records changed for it: a note is still an item of type research without `arch`, so its 구분, its state, its
//    page and every link to it are what they were, and nothing had to be moved in the live database. Only in that tab the table
//    has the columns 구분 and 상태, and its + opens a new note (the other tabs' + asks for a title and an address, as before).
//  - The page of the archive (#page=archive) is 참고사이트 alone: the site cards with their search (schArchRender).
// Before (eleventh / twentieth round): the archive's own page had two views, 문서 목록 and 참고사이트; its document table's column
// titles order and filter (제목, 담당자, 기한, 중요도, 최종수정일자, 드롭박스 URL), what is chosen shows as tags, this browser's own.
const SCH_ARCH={q:'',col:{},sort:{k:'',dir:1},lastq:''};
const SCH_AF_NAMES={pri:['중요도',{high:'높음',mid:'중간',low:'낮음'}],due:['기한',{past:'지난 기한',month:'이번 달','30':'30일 안',none:'기한 없음'}],dbx:['드롭박스 URL',{y:'주소 있음',n:'주소 없음'}],st:['상태',{prog:'진행',done:'완료'}]};
const SCH_ASORT={name:r=>norm(oneLine(schResearchBodyTitle(r))),who:r=>userName((r.people||[])[0])||'~',due:r=>r.date||'9',pri:r=>({high:0,mid:1,low:2})[r.pri||'mid']??9,mod:r=>{const d=modDate(r);return d?d.getTime():0;},st:r=>r.st==='done'?1:0,cat:r=>schResTagsOf(r)[0]||'~'};
// the tab the notes that were 리서치 stand in, and what a tab lists
const schDocEtc=()=>ARCH_TABS.includes('기타')?'기타':ARCH_TABS[ARCH_TABS.length-1]||'';
const schDocList=tab=>(tab&&tab===schDocEtc()?sortResearch(liveItems('research',null)):[]).concat(archList(tab));
const schDocCount=()=>ARCH_TABS.reduce((n,t)=>n+schDocList(t).length,0);
const schDocRefresh=()=>{ if($('.page.on [data-sec="research"]'))refreshSec('research'); };
function schArchTest(r,etc){ const c=SCH_ARCH.col, ppl=r.people||[];
  if(c.who&&(c.who==='none'?ppl.length>0:!ppl.includes(c.who)))return false; if(c.pri&&(r.pri||'mid')!==c.pri)return false; if(c.dbx&&(c.dbx==='y')!==!!schDocDbx(r))return false;
  if(etc){ if(c.st&&(r.st==='done'?'done':'prog')!==c.st)return false; if(c.cat){ const own=schResTagsOf(r); if(c.cat==='-'?own.length:!own.includes(c.cat))return false; } }
  if(c.due){ const d=r.date||''; if(c.due==='none')return !d; if(!d)return false; if(c.due==='past')return d<TODAY; if(c.due==='month')return d.slice(0,7)===TODAY.slice(0,7);
    if(c.due==='30'){ const t=new Date(TODAY+'T00:00:00'); t.setDate(t.getDate()+30); const e=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; return d>=TODAY&&d<=e; } }
  return true; }
function schArchChips(etc){ const c=SCH_ARCH.col, out=[], chip=(k,label)=>out.push(`<button class="sch-chip" data-archip="${k}" title="이 조건 지우기">${esc(label)}<i>✕</i></button>`);
  if(etc&&c.cat)chip('cat','구분: '+schTagLabel(c.cat));
  if(c.who)chip('who','담당자: '+(c.who==='none'?'미지정':userName(c.who))); for(const k of ['due','pri','dbx'].concat(etc?['st']:[]))if(c[k])chip(k,SCH_AF_NAMES[k][0]+': '+(SCH_AF_NAMES[k][1][c[k]]||c[k]));
  return out.join(''); }
function schArchColMenu(el,v){ const c=SCH_ARCH.col, go=()=>{S.archPage=1;schDocRefresh();}, so=SCH_ARCH.sort, q=(S.q.research||'').trim();
  const srt=(label,dir)=>({t:label,sel:so.k===v&&(so.dir||1)===dir,fn:()=>{SCH_ARCH.sort={k:v,dir};go();}});
  const fl=(key,val,item)=>({...item,sel:(c[key]||'')===val,fn:()=>{if(val)c[key]=val;else delete c[key];go();}});
  const all=q?schDocFind(q).map(x=>x.r):schDocList(S.archTab), ppl=[...new Set(all.flatMap(r=>r.people||[]))].sort((x,y)=>userName(x).localeCompare(userName(y))); let items=[];
  if(v==='name')items=[{hd:'정렬'},srt('가나다 순',1),srt('가나다 역순',-1)];
  else if(v==='cat')items=[{hd:'구분'},fl('cat','',{t:'전체 구분'}),...schResTags(all).map(([t,n])=>fl('cat',t,{t:schTagLabel(t)+'  '+n})),fl('cat','-',{t:'구분 없음'})];
  else if(v==='st')items=[{hd:'정렬'},srt('진행 먼저',1),srt('완료 먼저',-1),'-',{hd:'상태'},fl('st','',{t:'전체'}),fl('st','prog',{t:'진행',html:stIcon('prog')}),fl('st','done',{t:'완료',html:stIcon('done')})];
  else if(v==='who')items=[{hd:'정렬'},srt('이름 순',1),srt('이름 역순',-1),'-',{hd:'담당자'},fl('who','',{t:'전체 담당자'}),...ppl.map(u=>fl('who',u,{t:userName(u)+(u===sharedUser?' (나)':''),ico:av('av15')})),fl('who','none',{t:'미지정',html:'<span class="sch-role none">미지정</span>'})];
  else if(v==='due')items=[{hd:'정렬'},srt('빠른 순',1),srt('늦은 순',-1),'-',{hd:'기한'},fl('due','',{t:'전체'}),fl('due','past',{t:'지난 기한'}),fl('due','month',{t:'이번 달'}),fl('due','30',{t:'30일 안'}),fl('due','none',{t:'기한 없음'})];
  else if(v==='pri')items=[{hd:'정렬'},srt('높은 순',1),srt('낮은 순',-1),'-',{hd:'중요도'},fl('pri','',{t:'전체'}),...['high','mid','low'].map(x=>fl('pri',x,{t:priTxt[x],html:`<span class="pri pri-${x}">${priTxt[x]}</span>`}))];
  else if(v==='mod')items=[{hd:'정렬'},srt('오래된 순',1),srt('최근 순',-1)];
  else if(v==='dbx')items=[{hd:'드롭박스 URL'},fl('dbx','',{t:'전체'}),fl('dbx','y',{t:'주소 있음'}),fl('dbx','n',{t:'주소 없음'})];
  if(so.k===v&&items[0]&&items[0].hd==='정렬')items.splice(3,0,{t:'기본 순서로',fn:()=>{SCH_ARCH.sort={k:'',dir:1};go();}});
  menuPop(el,items.map((x,i)=>x==='-'||x.hd?x:{...x,k:String(i)}),{cls:'sch-colmenu'}); }
const schArchDbx=r=>{ const d=String(r.dbx||'').trim(); if(d)return d; const u=String(r.url||'').trim(); return /^(https?:\/\/)?(www\.)?dropbox\.com\/\S+/i.test(u)&&!/^dropbox\.com\.{3,}$/.test(u)?u:''; };
const schDocDbx=r=>freeResearch(r)?String(r.url||'').trim():schArchDbx(r);   // a note's own address stands in the last column, as it did in its table
const schArchLink=r=>{ const u=urlHref(r.url); return u&&!/^dropbox\.com\.{3,}$/.test(String(r.url||'').trim())?u:''; };   // the address the title opens, if it opens one
const schArchText=r=>String(r.body||'').replace(/<[^>]+>/g,' ');
function schDocFind(q){ const docs=[]; for(const t of ARCH_TABS)for(const r of schDocList(t))if(matchQ(q,r.title,r.desc,r.src,r.url,r.dbx,t,...(r.people||[]).map(userName),...schResTagsOf(r),schArchText(r)))docs.push({r,t}); return docs; }
function schArchFind(q){ const cards=[]; ARCH_SECTIONS.forEach((sec,si)=>sec.cards.forEach(c=>{ if(!c.trash&&matchQ(q,c.name,c.desc,c.url,c.note,sec.name))cards.push({c,si}); })); return {docs:[],cards}; }
// a row of the table. A note (what was 리서치) opens its page by its title; a document of the archive opens its site by the title
// when it has one (the archive's click rule). `etc`: the tab 기타, with 구분 before the title and 상태 after it.
function schDocRow(r,t,etc){ const note=freeResearch(r), u=note?'':schArchLink(r), ttl=esc(oneLine(etc||!note?schResearchBodyTitle(r):schResearchPreviewText(r))||'(제목 없음)'), dbx=schDocDbx(r), tags=etc?schResearchPreviewTags(r):[];
  return `<div class="rw ${S.panel===r.id?'sel':''}" data-open="${esc(r.id)}">${etc?`<div class="ct" title="${esc(tags.map(x=>'['+x+']').join(' '))}">${tags.length?tags.map(x=>`<strong class="research-prefix">[${esc(x)}]</strong>`).join(' '):'<span class="nil">-</span>'}</div>`:''}<div class="ttl">${(r.dot||isFresh(r)||(r.dots||[]).includes('g'))?'<i class="gd"></i>':''}${hasMention(r)?'<i class="gd rd" title="나를 호출한 댓글 · 글이 있습니다"></i>':''}${t?`<span class="ar-cat">${esc(t)}</span>`:''}${u?`<a class="tx ttl-link" href="${esc(u)}" target="_blank" rel="noopener" data-stop title="사이트 열기">${ttl}</a><i class="ttl-ic" title="제목을 누르면 사이트가 새 탭에서 열립니다">${svg('i-sch-link',13,13)}</i>`:`<span class="tx" title="${ttl}">${ttl}</span>`}<span class="acts"><button class="sh-btn" data-act="open" data-id="${esc(r.id)}">열기</button>${hasFiles(r)?`<button class="sh-btn" data-act="dl" data-id="${esc(r.id)}">다운로드 ${svg('i-dl',10,11,'color:#4f4f4f;margin-top:1px')}</button>`:''}</span></div>
    ${etc?`<div class="stc">${stIcon(r.st||'prog')}</div>`:''}<div class="who">${(r.people||[]).map(k=>`<span data-user="${esc(k)}">${av()}${esc(userName(k))}</span>`).join('')||emptyPerson()}</div><div class="d">${esc(dateShow(r))}</div><div class="pr"><span class="pri pri-${esc(r.pri||'mid')}">${priTxt[r.pri||'mid']||'중간'}</span></div><div class="mod">${esc(modTxt(r,true))}</div><div class="src">${schUrlCell(dbx)}</div></div>`; }
function schDocSecHtml(){ if(!ARCH_TABS.includes(S.archTab))S.archTab=ARCH_TABS[0]||'';
  const q=(S.q.research||'').trim(); if(SCH_ARCH.lastq!==q){ SCH_ARCH.lastq=q; S.archPage=1; }
  const etc=!q&&S.archTab===schDocEtc(), cards=schViewOf('res')!=='table', c=SCH_ARCH.col, so=SCH_ARCH.sort, key=SCH_ASORT[so.k], found=q?schDocFind(q):[];
  let rows=q?found:schDocList(S.archTab).map(r=>({r,t:''})); const before=rows.length; rows=rows.filter(x=>schArchTest(x.r,etc));
  if(key&&(etc||!['st','cat'].includes(so.k)))rows=rows.map((x,i)=>({x,i,v:key(x.r)})).sort((a,b)=>((a.v<b.v?-1:a.v>b.v?1:0)*(so.dir||1))||a.i-b.i).map(o=>o.x);
  const on={who:!!c.who,due:!!c.due,pri:!!c.pri,dbx:!!c.dbx,st:etc&&!!c.st,cat:etc&&!!c.cat}, th=(k,t)=>`<span data-arcol="${k}" class="${so.k===k?'sorted':''} ${so.k===k&&so.dir<0?'up':''} ${on[k]?'flt':''}" title="눌러서 정렬 · 조건 선택"><em>${t}</em>${svg('i-chev-d',8,4)}</span>`, chips=schArchChips(etc);
  const per=cards?schResPer():10, total=Math.max(1,Math.ceil(rows.length/per)); S.archPage=Math.min(Math.max(1,S.archPage),total); const page=rows.slice((S.archPage-1)*per,S.archPage*per);
  const none=`<div class="none">${before&&chips?'고른 조건에 맞는 자료가 없습니다. 위의 조건 표시를 눌러 지울 수 있습니다.':q?'검색어에 맞는 자료가 없습니다.':'등록된 자료가 없습니다. 탭 위의 + 버튼으로 추가하세요.'}</div>`;
  const tabs=`<div class="tabs ${q?'searching':''}" style="--tabn:${ARCH_TABS.length};--tabidx:${Math.max(0,ARCH_TABS.indexOf(S.archTab))}">${plusBtn('addtab','이 구분에 자료 추가').replace('class="sh-btn','data-addrow class="sh-btn')}<button class="tabmenu" data-tabmenu title="탭 추가 · 이름 변경 · 삭제">${svg('i-more2',2.5,13.7)}</button><ul style="height:53.5px">${ARCH_TABS.map(t=>`<li class="${!q&&t===S.archTab?'on':''}" data-tab="${esc(t)}">${esc(t)}${q?`<small>${found.filter(x=>x.t===t).length}</small>`:''}</li>`).join('')}</ul><div class="bar"><i style="left:calc(100%/${ARCH_TABS.length}*${Math.max(0,ARCH_TABS.indexOf(S.archTab))})"></i></div></div>`;
  const body=cards?`<div class="doc-cards">${page.length?researchGrid(page.map(x=>x.r)):`<div class="rgrid">${none}</div>`}</div>`
    :`<div class="tbl archive pv ${etc?'etc':''} ${chips?'flt':''}"><div class="hd">${etc?th('cat','구분'):''}${th('name','제목')}${etc?th('st','상태'):''}${th('who','담당자')}${th('due','기한')}${th('pri','중요도')}${th('mod','최종수정일자')}${th('dbx',etc?'URL':'드롭박스 URL')}</div>${page.map(x=>schDocRow(x.r,x.t,etc)).join('')}${page.length?'':none}<div class="ft"></div></div>`;
  return `<div class="arch doc-home ${cards?'as-cards':'as-table'}"><div class="ar-docs">${tabs}${q?`<div class="ar-note">모든 분류에서 찾은 자료 <b>${rows.length}</b>건 · 분류 이름을 누르면 검색을 지우고 그 분류로 이동</div>`:''}${chips?`<div class="ar-chips"><div class="sch-chiprow" data-chips="arch">${chips}</div><span class="n">${rows.length} / ${before}건</span></div>`:''}${body}${pager(S.archPage,total,'pg-arch').replace('class="pager','style="margin-top:44px" class="pager')}</div></div>`; }
// the title's + and the tab's +: a new note in 기타 (its page opens, as 새 리서치 did), a title and an address in the other tabs
function schDocAdd(el,tab){ if(tab===schDocEtc()){ const it=newItem('research'); openPanel(it.id); return; }
  openPop(el,`<div class="hd">${esc(tab)}에 자료 추가</div><div class="msg" style="padding-top:0"><input id="ar-title" placeholder="제목"><input id="ar-url" placeholder="출처 URL (선택)" style="margin-top:6px"><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button class="it" data-ar="cancel">취소</button><button class="it" data-ar="ok:${esc(tab)}" style="font-weight:600">추가</button></div></div>`); setTimeout(()=>$('#ar-title')?.focus(),0); }

/* ---------- the archive's own page: 참고사이트 ---------- */
function schArchSitesHtml(found){ const q=SCH_ARCH.q.trim(); let h='', n=0;
  ARCH_SECTIONS.forEach((sec,si)=>{ if(sec.gone)return; const live=sec.cards.filter(c=>!c.trash&&(!q||found.cards.some(x=>x.c===c))); if(q&&!live.length)return;
    h+=`<div class="asec" style="${n++===0?'padding-top:0':'padding-top:58px'}"><div class="h"><span class="nm" data-secname="${si}">${esc(sec.name)}</span><button class="menu" data-secmenu="${si}">${svg('i-more2',2.5,13.7)}</button></div>`;
    const N=5, cells=[...live.map(c=>({c})),...(q?[]:[{add:true}])], nrows=Math.ceil(cells.length/N); h+=`<div class="agrid g5">`;   // five in a row (owner's design, 2026-11-23)
    for(let r=0;r<nrows;r++)for(let k=0;k<N;k++){ const idx=r*N+k, cell=cells[idx], full=(r*N+N-1<cells.length)&&!cells[r*N+N-1].add;
      if(!cell){h+=`<div class="cell" style="border-left:0"></div>`;continue;}
      h+=`<div class="cell ${k===0?'first':''} ${cell.add?'addc':''} ${cell.add&&k===0&&r>0?'alone':''}">`;
      if(cell.add)h+=plusBtn('add','자료 추가').replace('class="sh-btn','data-addcard="'+si+'" class="sh-btn');
      else h+=`<div class="acard" data-acard="${si}:${cell.c.id}"><div class="ic"><svg class="pict" aria-hidden="true"><use href="#pic-research"/></svg>${logoImg(cell.c.url)}</div><h4 title="${esc(cell.c.name)}">${urlHref(cell.c.url==='#'?'':cell.c.url)?`<a class="ttl-link" href="${esc(urlHref(cell.c.url))}" target="_blank" rel="noopener" data-stop title="사이트 열기">${esc(cell.c.name)}</a>`:esc(cell.c.name)}</h4><p>${esc(oneLine(cell.c.desc))}</p><button class="more" data-cardmenu="${si}:${cell.c.id}">${svg('i-more2',2.5,13.7)}</button></div>`;
      h+=`</div>`; }
    h+=`</div></div>`; });
  if(q&&!n)h+='<div class="ar-none">검색어에 맞는 참고사이트가 없습니다.</div>';
  return h+(q?'':`<button class="sh-btn newsec" data-newsec>구분 새로 만들기</button>`); }
function schArchBody(){ const q=SCH_ARCH.q.trim(), found=q?schArchFind(q):{docs:[],cards:[]}, n=q?found.cards.length:ARCH_SECTIONS.reduce((s,x)=>s+(x.gone?0:x.cards.filter(c=>!c.trash).length),0);
  const cnt=$('#arch-pw .arch-title .rep-n'); if(cnt)cnt.textContent=n; const box=$('#ar-body'); if(box)box.innerHTML=`<div class="ar-sites">${schArchSitesHtml(found)}</div>`; }
function schArchRender(){ if(!ARCH_TABS.includes(S.archTab))S.archTab=ARCH_TABS[0]||''; const pw=$('#arch-pw'), keep=pw.querySelector('input[data-arq]'), had=keep&&document.activeElement===keep, pos=had?keep.selectionStart:0;
  pw.innerHTML=`<div class="arch-title">참고사이트<span class="rep-n"></span></div><div class="ar-pv sites"><div class="ar-top">
      <label class="srch box ar-q" title="참고사이트 검색">${svg('pic-search',15,15)}<input data-arq placeholder="참고사이트 검색" aria-label="참고사이트 검색" value="${esc(SCH_ARCH.q)}" autocomplete="off">${qx(SCH_ARCH.q)}</label></div>
    <div id="ar-body"></div>${partnerSection('margin-top:120px')}</div>`;   // nothing below it: the footer keeps its own distance, as on the other pages
  schArchBody(); if(had){ const i=pw.querySelector('input[data-arq]'); if(i){i.focus();try{i.setSelectionRange(pos,pos);}catch(_){}} }
  schDocRefresh(); }   // the tabs, their menu and the + are the archive's own handlers: they end in renderArchive, which lands here — the section of the open page is drawn again with it
let schArchT=0;
document.addEventListener('input',e=>{ const t=e.target; if(!t||!t.matches||!t.matches('input[data-arq]'))return; SCH_ARCH.q=t.value; clearTimeout(schArchT); schArchT=setTimeout(schArchBody,140); });
document.addEventListener('click',e=>{ if(!PREVIEW_ON||!e.target.closest)return; const home=e.target.closest('.doc-home'), T=e.target;
  if(home){ const col=T.closest('[data-arcol]'); if(col){ e.stopPropagation(); schArchColMenu(col,col.dataset.arcol); return; }
    const chip=T.closest('[data-archip]'); if(chip){ e.stopPropagation(); delete SCH_ARCH.col[chip.dataset.archip]; S.archPage=1; schDocRefresh(); return; }
    const add=T.closest('[data-addrow]'); if(add){ const tab=S.hoverTab&&ARCH_TABS.includes(S.hoverTab)?S.hoverTab:S.archTab; if(tab===schDocEtc()){ e.stopPropagation(); schDocAdd(add,tab); return; } }   // the other tabs: the archive's own window
    const tab=T.closest('.tabs.searching [data-tab]'); if(tab){ S.q.research=''; SCH_ARCH.lastq=''; const i=$('.page.on #sec-research .srch input, .page.on .sec-doc .srch input'); if(i){i.value='';const x=i.parentElement.querySelector('.q-x');if(x)x.hidden=true;} } }   // the page's own handler then opens that kind
  const plus=T.closest('.sec-doc .new-research'); if(plus){ e.stopPropagation(); schDocAdd(plus,S.archTab); return; }
},true);
