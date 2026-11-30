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
// 내보내기: a small menu — 요약 (the whole WBS on one A1 sheet), FULL (that sheet and the phases' detail sheets) and, when the picker
// shows one phase, that phase's detail alone
function schActPdfMenu(btn){ const pid=S.proj, m=pid&&schHas(pid)?schModel(pid):null; if(!m||!m.plan.tasks.length){ toast('내보낼 일정이 없습니다.',2600); return; }
  const g=SCHU.phase&&SCHU.phase!=='none'&&m.phases.find(x=>x.code===SCHU.phase), n=schA1DetailPages(pid).length;
  const it=(k,t,s)=>`<div class="it" data-a1="${k}"><b>${esc(t)}</b><small>${esc(s)}</small></div>`;
  openPop(btn,`<div class="a1-menu">${it('sum','요약','전체 WBS 요약 · A1 1장')}${it('full','FULL',`전체 WBS 요약 + 단계 상세 · A1 ${1+n}장`)}${g?it('ph:'+g.code,`${g.code} 상세`,`${schA1PhName(g)} · A1 ${schA1DetailPages(pid,[g.code]).length}장`):''}</div>`,{cls:'a1-pop',right:true}); }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-actpop],[data-actpdf],.a1-pop [data-a1]'); if(!t)return; e.stopPropagation(); e.preventDefault();
  if(t.hasAttribute('data-actpop')){ if(S.page==='project'&&S.proj)schActPop(S.proj); return; }
  if(t.hasAttribute('data-actpdf')){ if(popEl&&popEl.classList.contains('a1-pop')){ closePop(); return; } schActPdfMenu(t); return; }
  const k=t.dataset.a1; closePop(); schA1Print(S.proj,k.startsWith('ph:')?{form:'full',codes:[k.slice(3)],noSum:true}:{form:k}); },true);
if(SCH_SOLO){ { const v=new URLSearchParams(location.search).get('tab'); if(SCH_SOLO_TAB[v])SCHU.tab=v;   // the view asked for; then out of the address, so that a reload keeps the view chosen in the window since
    try{ history.replaceState(history.state,'',location.pathname+'?solo=act'+location.hash); }catch(e){} }
  window.addEventListener('resize',()=>{ clearTimeout(schSoloFit.t); schSoloFit.t=setTimeout(()=>{ if(typeof schMount==='function')schMount(); },120); });
  // the window's name: the project's (applyBranding gives every page the workspace's name)
  const brand=applyBranding; applyBranding=function(){ brand(); const p=S.page==='project'&&PROJECTS[S.proj]; if(p)document.title=(p.full||pname(p))+' · 액션'; }; }
