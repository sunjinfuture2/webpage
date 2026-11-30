/* ---------- 액션 (일정 · 리스트 · 관계도) in a window of its own (fifty-first round) ---------- */
// Owner, 2026-11-29: "액션 일정의 우하단에 액션관계도처럼 전체보기 뱃지를 하나 달아주는데, 디자인은 새창에서 열어보기 픽토그램처럼 생긴걸
// 넣어줘. 이걸 누르면 새 창에서 일정이 보이게 될거야. 사이드바 등 다른 ui없이 좌우여백도 현재의 1/2정도로 줄이고 화면에 꽉차게 하고
// 확대도 되게. 접었다 펴는게 되는 기능을 만들어줘." — then "리스트하고 관계도도 새창에서 보이게해놔", "인터넷창에서 하나 새로 열리게",
// and (2026-11-30) "이 버튼들 싹 없애고 판교 AIDC라고 써진거 위로 위치를 옮겨 … 업로드 바로옆에 pdf 픽토그램이랑 내보내기 버튼".
//   · the badge: the lower right corner of each of the three views, the relation map's 44 px button with a pictogram of a window
//     opened outward (`[data-actpop]`, schActPopBtn); a phone has none.
//   · the window: a browser tab with the same page at ?solo=act&tab=<view> (html.sch-solo; the head of original.html sets the class
//     before anything is drawn): no sidebar, top bar, notice, overview, other section or footer — the 액션 section alone with its
//     three tabs, the project's name above its title, its sides 72 (half of the page's 145, fitLayout), its view down to 24 above the
//     window's foot (schSoloFit). It is the app itself: the login, the live updates and every change are the site's own.
//   · its pickers' row: (i), 업로드 and 내보내기 with a PDF pictogram (schActPdfBtn: the action schedule as the owner's A1 sheets,
//     98-act-a1.js). The zoom / fold / close buttons of the first version were taken out again (owner, 2026-11-30); the phases fold by
//     their triangles and the map zooms by the wheel and its fit badge, as on the page.
//   · the pickers of the page go along: sessionStorage (aidc-sch-ui) is copied into a tab the page opens, and the view is in its
//     address (a tab already open for the project is reused and only gets the address).
const SCH_SOLO=PREVIEW_ON&&(()=>{ try{ return new URLSearchParams(location.search).get('solo')==='act'; }catch(e){ return false; } })();
if(SCH_SOLO)document.documentElement.classList.add('sch-solo');
let schSoloH=0;
const SCH_POP_IC='<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true"><path d="M9.5 3H4.6A1.6 1.6 0 0 0 3 4.6v12.8A1.6 1.6 0 0 0 4.6 19h12.8a1.6 1.6 0 0 0 1.6-1.6V12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M13.3 3H19v5.7M19 3l-8.4 8.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// a sheet with its corner folded and a red PDF label (the colour PDF is known by)
const SCH_PDF_IC='<svg class="pdf-ic" width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 1.6h6l3.4 3.4v9.4H4.2z" fill="#fff" stroke="#C4302B" stroke-width="1.1" stroke-linejoin="round"/><path d="M10.1 1.7v3.4h3.4" fill="none" stroke="#C4302B" stroke-width="1.1" stroke-linejoin="round"/><rect x=".6" y="7.2" width="10.6" height="5.6" rx="1.2" fill="#C4302B"/><path d="M2.2 11.6V8.4h1.1a.9.9 0 0 1 0 1.8H2.2M5.1 11.6V8.4h.8a1.3 1.4 0 0 1 0 3.2zM8.3 11.6V8.4h1.6M8.3 10h1.3" fill="none" stroke="#fff" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SCH_SOLO_TAB={gantt:'일정',list:'리스트',net:'관계도'};
const schActPopBtn=()=>SCH_SOLO||schMob()?'':`<button type="button" class="sh-btn act-pop" data-actpop title="새 창에서 크게 보기 — ${SCH_SOLO_TAB[SCHU.tab]||'일정'}만 화면 가득" aria-label="새 창에서 크게 보기">${SCH_POP_IC}</button>`;
const schActPdfBtn=()=>`<button type="button" class="sh-btn lib sch-xl sch-pdfb" data-actpdf title="액션 일정을 A1 PDF로 내보내기 (전체 WBS 요약 · 단계 상세)">${SCH_PDF_IC}내보내기</button>`;
function schActPop(pid){ schUiSave(); const u=location.pathname+'?solo=act&tab='+encodeURIComponent(SCHU.tab||'gantt')+'#page=project&proj='+encodeURIComponent(pid);
  const win=window.open(u,'aidc-act-'+pid);   // a tab of the browser (owner: "인터넷창에서 하나 새로 열리게"), one per project
  if(!win){ toast('브라우저가 새 창을 막았습니다. 이 사이트의 팝업을 허용한 뒤 다시 눌러주세요.',4200); return; } try{ win.focus(); }catch(e){} }
// the view as tall as the window: the three views are as tall as --schh here (html.sch-solo), so the section ends where --schh says;
// it is set so that the section ends 24 above the window's foot. Answers whether it changed (schMount draws again then).
function schSoloFit(){ if(!SCH_SOLO)return false; const sec=$('#sch-actions'); if(!sec)return false; const z=LAYOUT.zoom||1;
  if(schSoloH&&!sec.style.getPropertyValue('--schh'))sec.style.setProperty('--schh',schSoloH+'px');   // a section drawn anew starts from the last height
  const cur=parseFloat(getComputedStyle(sec).getPropertyValue('--schh'))||600, over=(sec.getBoundingClientRect().bottom-(window.innerHeight-24))/z, h=Math.max(220,Math.floor(cur-over));
  schSoloH=h; if(Math.abs(h-cur)<1)return false; sec.style.setProperty('--schh',h+'px'); return true; }
// 내보내기 (owner, 2026-11-30: "워크별로 선택해서 PDF출력 … 액션일정에 관해서는 PDF랑 엑셀 가이드가 되는것들을 둘다 등록하고 내보낼 수
// 있게"): a small panel — the works (phases) to print, 요약 / FULL, the files: PDF (the owner's A1 sheets, 98-act-a1.js, of the works
// chosen) and 엑셀 (the guide workbook's form, 96-xlsx-export.js: always the whole schedule, so that FULL loads back unchanged).
// The works start as the phase the picker shows, else all of them.
const SCH_A1X={codes:null,form:'full',pdf:true,xlsx:false};
function schActPdfPanel(){ const pid=S.proj, m=pid&&schHas(pid)?schModel(pid):null; if(!m)return ''; const phs=m.phases.filter(g=>g.tasks.length), X=SCH_A1X, on=g=>!X.codes||X.codes.includes(g.code), all=phs.every(on);
  const none=!!X.codes&&!X.codes.length, n=none?0:X.form==='full'?1+schA1DetailPages(pid,X.codes||undefined).length:1;
  return `<div class="a1-menu"><h6>워크<label class="all"><input type="checkbox" data-a1all ${all?'checked':''}>전체</label></h6>
    <div class="wk">${phs.map(g=>`<label><input type="checkbox" data-a1wk="${esc(g.code)}" ${on(g)?'checked':''}><b>${esc(g.code)}</b><span>${esc(schA1PhName(g))}</span><small>${g.tasks.length}</small></label>`).join('')}</div>
    <h6>형식</h6><div class="seg"><button type="button" data-a1f="sum" class="${X.form==='sum'?'on':''}">요약</button><button type="button" data-a1f="full" class="${X.form==='full'?'on':''}">FULL</button></div>
    <p class="say">${X.form==='full'?'고른 워크의 WBS 요약 + 단계 상세':'고른 워크의 WBS 요약 1장'}</p>
    <h6>파일</h6><label class="fl"><input type="checkbox" data-a1file="pdf" ${X.pdf?'checked':''}>${SCH_PDF_IC}<b>PDF</b><small>A1 가로 · ${n}장</small></label>
    <label class="fl"><input type="checkbox" data-a1file="xlsx" ${X.xlsx?'checked':''}>${schXFileIc('xlsx')}<b>엑셀</b><small>가이드 양식 · 전체 워크</small></label>
    <button type="button" class="go" data-a1go ${(X.pdf&&!none)||X.xlsx?'':'disabled'}>내보내기</button></div>`; }
function schActPdfMenu(btn){ const pid=S.proj, m=pid&&schHas(pid)?schModel(pid):null; if(!m||!m.plan.tasks.length){ toast('내보낼 일정이 없습니다.',2600); return; }
  SCH_A1X.codes=SCHU.phase&&SCHU.phase!=='none'&&m.phases.some(x=>x.code===SCHU.phase&&x.tasks.length)?[SCHU.phase]:null;
  openPop(btn,schActPdfPanel(),{cls:'a1-pop a1-sp',right:true}); }
function schActPdfRedraw(){ const p=popEl&&popEl.classList.contains('a1-sp')?popEl:null; if(p)p.innerHTML=schActPdfPanel(); }
async function schActPdfGo(){ const pid=S.proj, X=SCH_A1X, codes=X.codes?X.codes.slice():undefined; closePop();
  if(X.xlsx){ try{ await schXlGuideSave(pid,['act'],{act:X.form}); }catch(e){ toast('엑셀 파일을 만들지 못했습니다: '+String(e&&e.message||e),4200); } }
  if(X.pdf&&!(codes&&!codes.length))setTimeout(()=>schA1Print(pid,{form:X.form,codes}),X.xlsx?600:0); }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-actpop],[data-actpdf],.a1-sp [data-a1f],.a1-sp [data-a1go]'); if(!t)return; e.stopPropagation(); e.preventDefault();
  if(t.hasAttribute('data-actpop')){ if(S.page==='project'&&S.proj)schActPop(S.proj); return; }
  if(t.hasAttribute('data-actpdf')){ if(popEl&&popEl.classList.contains('a1-sp')){ closePop(); return; } schActPdfMenu(t); return; }
  if(t.hasAttribute('data-a1f')){ SCH_A1X.form=t.dataset.a1f; schActPdfRedraw(); return; }
  if(t.hasAttribute('data-a1go')&&!t.disabled)schActPdfGo(); },true);
document.addEventListener('change',e=>{ const t=e.target; if(!t.closest||!t.closest('.a1-sp'))return; const m=S.proj&&schModel(S.proj); if(!m)return; const all=m.phases.filter(g=>g.tasks.length).map(g=>g.code), X=SCH_A1X;
  if(t.hasAttribute('data-a1all'))X.codes=t.checked?null:[];
  else if(t.dataset.a1wk){ const cur=new Set(X.codes||all); if(t.checked)cur.add(t.dataset.a1wk); else cur.delete(t.dataset.a1wk); X.codes=cur.size===all.length?null:all.filter(c=>cur.has(c)); }
  else if(t.dataset.a1file)X[t.dataset.a1file]=t.checked;
  schActPdfRedraw(); });
if(SCH_SOLO){ { const v=new URLSearchParams(location.search).get('tab'); if(SCH_SOLO_TAB[v])SCHU.tab=v;   // the view asked for; then out of the address, so that a reload keeps the view chosen in the window since
    try{ history.replaceState(history.state,'',location.pathname+'?solo=act'+location.hash); }catch(e){} }
  window.addEventListener('resize',()=>{ clearTimeout(schSoloFit.t); schSoloFit.t=setTimeout(()=>{ if(typeof schMount==='function')schMount(); },120); });
  // the window's name: the project's (applyBranding gives every page the workspace's name)
  const brand=applyBranding; applyBranding=function(){ brand(); const p=S.page==='project'&&PROJECTS[S.proj]; if(p)document.title=(p.full||pname(p))+' · 액션'; }; }
