/* ---------- 액션 (일정 · 리스트 · 관계도) in a window of its own (fifty-first round) ---------- */
// Owner, 2026-11-29: "액션 일정의 우하단에 액션관계도처럼 전체보기 뱃지를 하나 달아주는데, 디자인은 새창에서 열어보기 픽토그램처럼 생긴걸
// 넣어줘. 이걸 누르면 새 창에서 일정이 보이게 될거야. 사이드바 등 다른 ui없이 좌우여백도 현재의 1/2정도로 줄이고 화면에 꽉차게 하고
// 확대도 되게. 접었다 펴는게 되는 기능을 만들어줘." — and then: "리스트하고 관계도도 새창에서 보이게해놔".
//   · the badge: the lower right corner of each of the three views, the relation map's 44 px button with a pictogram of a window
//     opened outward (`[data-actpop]`, schActPopBtn); a phone has none.
//   · the window: the same page opened with ?solo=act&tab=<view> (html.sch-solo; the head of original.html sets the class before
//     anything is drawn): no sidebar, top bar, notice, overview, other section or footer — the 액션 section alone with its three tabs,
//     its sides 72 (half of the page's 145, fitLayout), its view down to 24 above the window's foot (schSoloFit). It is the app
//     itself, so the login, the live updates and every change (bars pulled, relations, tasks opened in the panel) are the site's own.
//   · its tools, at the right of the pickers: 일정 — zoom of the time axis (− / % / +, Ctrl + wheel; schGanttBuild multiplies its px
//     by schSoloZ) and 모두 펴기 / 모두 접기 of the phases; 관계도 — − / % / + of the map's own zoom (the wheel and the fit badge stay
//     as on the page); 리스트 — nothing to zoom or fold (it has no phase lines since the thirty-fourth round); 닫기 in all three.
//   · the pickers of the page go along: sessionStorage (aidc-sch-ui) is copied into a window the page opens, and the view is in its
//     address (a window already open for the project is reused and only gets the address).
const SCH_SOLO=PREVIEW_ON&&(()=>{ try{ return new URLSearchParams(location.search).get('solo')==='act'; }catch(e){ return false; } })();
if(SCH_SOLO)document.documentElement.classList.add('sch-solo');
let schSoloZ=1, schSoloH=0;
const SCH_POP_IC='<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true"><path d="M9.5 3H4.6A1.6 1.6 0 0 0 3 4.6v12.8A1.6 1.6 0 0 0 4.6 19h12.8a1.6 1.6 0 0 0 1.6-1.6V12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M13.3 3H19v5.7M19 3l-8.4 8.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SCH_SOLO_TAB={gantt:'일정',list:'리스트',net:'관계도'};
const schActPopBtn=()=>SCH_SOLO||schMob()?'':`<button type="button" class="sh-btn act-pop" data-actpop title="새 창에서 크게 보기 — ${SCH_SOLO_TAB[SCHU.tab]||'일정'}만 화면 가득" aria-label="새 창에서 크게 보기">${SCH_POP_IC}</button>`;
const schSoloPcTxt=()=>Math.round((SCHU.tab==='net'?SCHU.netZoom||1:schSoloZ)*100)+'%';
function schSoloPc(){ const pc=$('#sch-actions .gs-pc'); if(pc)pc.textContent=schSoloPcTxt(); }
// the tools of the window, at the right of the pickers (by view)
function schSoloTools(){ const v=SCHU.tab, zoom=v==='gantt'||v==='net', hint=v==='gantt'?' (Ctrl + 휠)':' (휠)';
  return `<div class="gs-tools">${zoom?`<span class="gs-z"><button type="button" class="sh-btn" data-gsolo="zout" title="축소${hint}" aria-label="축소">−</button><button type="button" class="sh-btn gs-pc" data-gsolo="z1" title="원래 크기">${schSoloPcTxt()}</button><button type="button" class="sh-btn" data-gsolo="zin" title="확대${hint}" aria-label="확대">+</button></span>`:''}
  ${v==='gantt'?'<button type="button" class="sh-btn" data-gsolo="open">모두 펴기</button><button type="button" class="sh-btn" data-gsolo="shut">모두 접기</button>':''}<button type="button" class="sh-btn gs-x" data-gsolo="close" title="이 창 닫기">닫기</button></div>`; }
function schActPop(pid){ schUiSave(); const u=location.pathname+'?solo=act&tab='+encodeURIComponent(SCHU.tab||'gantt')+'#page=project&proj='+encodeURIComponent(pid);
  const w=(screen.availWidth||1920), h=(screen.availHeight||1080), win=window.open(u,'aidc-act-'+pid,`popup=yes,width=${w},height=${h},left=${screen.availLeft||0},top=${screen.availTop||0}`);
  if(!win){ toast('브라우저가 새 창을 막았습니다. 이 사이트의 팝업을 허용한 뒤 다시 눌러주세요.',4200); return; } try{ win.focus(); }catch(e){} }
// the view as tall as the window: the three views are as tall as --schh here (html.sch-solo), so the section ends where --schh says;
// it is set so that the section ends 24 above the window's foot. Answers whether it changed (schMount draws again then).
function schSoloFit(){ if(!SCH_SOLO)return false; const sec=$('#sch-actions'); if(!sec)return false; const z=LAYOUT.zoom||1;
  if(schSoloH&&!sec.style.getPropertyValue('--schh'))sec.style.setProperty('--schh',schSoloH+'px');   // a section drawn anew starts from the last height
  const cur=parseFloat(getComputedStyle(sec).getPropertyValue('--schh'))||600, over=(sec.getBoundingClientRect().bottom-(window.innerHeight-24))/z, h=Math.max(220,Math.floor(cur-over));
  schSoloH=h; if(Math.abs(h-cur)<1)return false; sec.style.setProperty('--schh',h+'px'); return true; }
// the chart's zoom keeps one date in its place: the buttons the first date in view (the chart grows to the right of what is read),
// the wheel the date under the pointer
function schSoloZoom(to,atX){ const host=$('#sch-gantt .sg-scroll'); if(!host||!host._px)return; const z1=Math.max(.25,Math.min(8,to)); if(Math.abs(z1-schSoloZ)<1e-3)return;
  const z=LAYOUT.zoom||1, view=host.clientWidth-SG.left-1, off=atX==null?0:Math.max(0,Math.min(view,(atX-host.getBoundingClientRect().left)/z-SG.left-1)), at=(host.scrollLeft+off)/host._px+host._o;
  schSoloZ=z1; schGanttBuild(S.proj); host.scrollLeft=Math.max(0,(at-host._o)*host._px-off); const tb=host.parentElement.querySelector('.sg-topbar'); if(tb){ tb._echo=host.scrollLeft; tb.scrollLeft=host.scrollLeft; }
  schSoloPc(); }
// the map's zoom from the buttons: around the middle of the map (the wheel zooms around the pointer, schNetZoomAt)
function schSoloNetZoom(dir){ const host=$('#sch-net .sn-scroll'); if(!host)return; if(!dir){ SCHU.netFit=false; SCHU.netZoom=1; schNetBuild(S.proj); schUiSave(); }
  else{ const r=host.getBoundingClientRect(); schNetZoomAt(dir,r.left+r.width/2,r.top+r.height/2); } schSoloPc(); }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-actpop],[data-gsolo]'); if(!t)return; e.stopPropagation(); e.preventDefault();
  if(t.hasAttribute('data-actpop')){ if(S.page==='project'&&S.proj)schActPop(S.proj); return; }
  const k=t.dataset.gsolo, m=S.proj&&schHas(S.proj)?schModel(S.proj):null, net=SCHU.tab==='net';
  if(k==='zin'){ if(net)schSoloNetZoom(1); else schSoloZoom(schSoloZ*1.25); } else if(k==='zout'){ if(net)schSoloNetZoom(-1); else schSoloZoom(schSoloZ/1.25); } else if(k==='z1'){ if(net)schSoloNetZoom(0); else schSoloZoom(1); }
  else if(k==='open'&&m){ SCHU.open=m.phases.filter(g=>g.tasks.length).map(g=>g.code); schRefresh(); }
  else if(k==='shut'){ SCHU.open=[]; schRefresh(); }
  else if(k==='close')window.close(); },true);
// Ctrl + wheel over the chart zooms its time (not the page); the map zooms by the wheel alone, as on the page
// (caught on the way down: the map's own handler draws the map anew, and the element under the pointer is gone after it)
document.addEventListener('wheel',e=>{ if(!SCH_SOLO||!e.target.closest)return; if(e.target.closest('#sch-net')){ setTimeout(schSoloPc,0); return; }
  if(!(e.ctrlKey||e.metaKey)||!e.target.closest('#sch-gantt'))return; e.preventDefault(); schSoloZoom(schSoloZ*(e.deltaY<0?1.12:1/1.12),e.target.closest('.sg-left')?null:e.clientX); },{passive:false,capture:true});
if(SCH_SOLO){ { const v=new URLSearchParams(location.search).get('tab'); if(SCH_SOLO_TAB[v])SCHU.tab=v;   // the view asked for; then out of the address, so that a reload keeps the view chosen in the window since
    try{ history.replaceState(history.state,'',location.pathname+'?solo=act'+location.hash); }catch(e){} }
  window.addEventListener('resize',()=>{ clearTimeout(schSoloFit.t); schSoloFit.t=setTimeout(()=>{ if(typeof schMount==='function')schMount(); },120); });
  // the window's name: the project's (applyBranding gives every page the workspace's name)
  const brand=applyBranding; applyBranding=function(){ brand(); const p=S.page==='project'&&PROJECTS[S.proj]; if(p)document.title=(p.full||pname(p))+' · 액션'; }; }
