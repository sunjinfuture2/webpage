/* ---------- 액션 일정 as the owner's A1 sheets (fifty-first round) ---------- */
// Owner, 2026-11-30: "액션일정을 pdf 내보내기 하면 내가 첨부한 pdf가이드대로 내보내지게 만들어줘" with two A1 sheets (printed from
// Chromium, 841 × 594 mm, landscape): "판교 AIDC 통합 개발 일정 — 전체 WBS 요약" and "판교 AIDC — W1 사업정의·RFP / W2 사업성·권리 상세
// 일정". Both are drawn here from the calculated plan and printed through the browser (대상 'PDF로 저장'), like the guides were.
//   · 요약 = the summary sheet: the phases (navy bars) and rows that sum the tasks up — consecutive WBS numbers of a phase, cut where a
//     task does not follow the one before it (schA1Cut), a gate's task always a row of its own; when the tasks fit the page
//     (80 rows) every task is a row. Columns WBS · 작업 · 시작 · 완료 · 기간 · 여유 and months on the right (from the first task's month
//     to 7 months after the operation date, ▶ = ends beyond). A bar per task coloured by its float to the operation date
//     (CP ≤ 0, 주의 1–14, 15 and more, outside the path grey, done green, conditional hatched), ◆ milestones (gates black) with
//     their dates. Figures at the top right: 운영개시 관리목표, 조건부 예상, 예비기간, CP 업무, 데이터 파일.
//   · FULL = the summary sheet and the detail sheets: phases two (or more) to a sheet while they fit (about 36 tasks), a larger one
//     over several; a row per task sorted by start with 선행 / 후속 WBS (FS plain, SS / FF marked), 승인 / 실행 역할, 완료기준·조건, 여유
//     and thirds of months (1~10 · 11~20 · 21~말일); below, the key milestones and gates and every task's predecessors and successors
//     (dashed = a task of another sheet).
//   · reached from the window of its own (내보내기 beside 업로드, 97-act-solo.js) and from the export window: a PDF of a report that
//     holds 액션 일정 prints this part as these A1 sheets inside the A4 report (named page `a1`; Word / PPT keep their own forms).
const A1C={navy:'1E2B4D',band:'E7ECF5',line:'D5DBE5',grid:'E4E8EE',year:'9AA5B6',ink:'1F2430',grey:'6B7280',cp:'C62828',near:'EF8A1D',ok:'2F6DB5',out:'8F98A6',done:'2E8B57',cond:'C3C8D1',gate:'111111',ms:'2F6DB5',tag:'9A6700'};
const A1=({W:841,H:594,X:12,T:11,B:8});
const a1d=s=>s?String(s).slice(2).replace(/-/g,'.'):'';          // 26.11.02
const a1md=s=>s?String(s).slice(5).replace('-','/'):'';          // 11/02
const a1n=v=>Math.round(v*100)/100;
function schA1PhName(g){ return String(g.label||g.code).replace(/^\s*\d+[).]?\s*/,'').trim()||g.code; }
function schA1PhLabel(g){ const l=String(g.label||'').trim(); return /^\d/.test(l)?l.replace(/^(\d+)[).]?\s*/,'$1 '):`${String(g.code).replace(/^W/,'')} ${schA1PhName(g)}`; }
// what one task is: its dates, its colour, its float written out
function schA1Info(m,t,gates){ const P=AIDCSchedule.progress, D=AIDCSchedule.dates, r=m.res.tasks[t.id], done=P.isDone(t), cond=/^조건부/.test(schStatus(t)), ms=t.kind==='milestone';
  const col=done?'done':cond?'cond':r.criticality==='critical'?'cp':r.criticality==='near'?'near':r.criticality==='outside'?'out':'ok';
  return {t,r,done,cond,ms,col,gate:gates.get(t.id)||null,days:ms?0:D.diffDays(r.finish,r.start)+1}; }
function schA1Float(list){ const real=list.filter(x=>!x.cond&&!x.done&&x.r.slack!=null), v=real.length?Math.min(...real.map(x=>x.r.slack)):null;
  if(v==null)return list.length&&list.every(x=>x.cond)?['조건부','grey']:list.every(x=>x.done)&&list.length?['완료','done']:['—','grey'];
  return v<=0?['CP','cp']:[v+'일',v<=14?'near':'ok']; }
// the context both sheets share
function schA1Ctx(pid,codes){ const m=schModel(pid); if(!m||!m.plan.tasks.length)return null; const D=AIDCSchedule.dates, p=PROJECTS[pid]||{}, src=SCH.src[pid]||{}, root=SCHED[pid]||{};
  const gl=schGates(pid,m), gates=new Map(gl.filter(g=>g.t).map(g=>[g.t.id,g])), info=new Map(m.plan.tasks.map(t=>[t.id,schA1Info(m,t,gates)]));
  const op=m.res.operationDate||'', target=op?D.addDays(op,-(m.res.operationDelay||0)):'', file=String(src.sourceFile||'').split(',')[0].trim();
  const fd=(file.match(/(20\d{2})(\d{2})(\d{2})/)||[]).slice(1).join('-')||((root.src||{}).at||'').slice(0,10)||m.plan.statusDate;
  const reserve=m.plan.tasks.filter(t=>/예비기간/.test(t.name)).reduce((a,t)=>a+info.get(t.id).days,0);
  return {pid,m,p,proj:pname(p)||p.tag||'프로젝트',   /* the project as the file's name and the Excel's title write it (fifty-sixth round) */gl,gates,info,op,target,file,fileDate:fd,reserve,codes:codes&&codes.length?codes:null,phases:m.phases.filter(g=>g.tasks.length&&(!codes||!codes.length||codes.includes(g.code)))}; }
const schA1Chain=(m,a,b)=>(m.pred.get(b.id)||[]).some(e=>e.from===a.id);
// cut a run of tasks into k rows: groups of about equal size, preferring cuts where a task does not follow the one before it
function schA1Cut(m,seg,k){ const n=seg.length; k=Math.max(1,Math.min(k,n)); if(k===n)return seg.map(t=>[t]); if(k===1)return [seg];
  const s=n/k, pen=i=>schA1Chain(m,seg[i-1],seg[i])?1.6:0, INF=1e9, dp=Array.from({length:k+1},()=>new Array(n+1).fill(INF)), at=Array.from({length:k+1},()=>new Array(n+1).fill(0)); dp[0][0]=0;
  for(let j=1;j<=k;j++)for(let i=j;i<=n;i++)for(let a=j-1;a<i;a++){ if(dp[j-1][a]>=INF)continue; const c=dp[j-1][a]+(i-a-s)**2+(a>0?pen(a):0); if(c<dp[j][i]){dp[j][i]=c;at[j][i]=a;} }
  const out=[]; let i=n; for(let j=k;j>0;j--){ const a=at[j][i]; out.unshift(seg.slice(a,i)); i=a; } return out; }
function schA1Rows(c,maxRows){ const {m}=c, phs=c.phases, N=phs.reduce((a,g)=>a+g.tasks.length,0), budget=maxRows-phs.length, byNo=(a,b)=>schNoOf(a)-schNoOf(b)||a.order-b.order;
  if(N<=budget)return {grouped:false,phases:phs.map(g=>({g,rows:g.tasks.slice().sort(byNo).map(t=>[t])}))};
  return {grouped:true,phases:phs.map(g=>{ const ts=g.tasks.slice().sort(byNo), want=Math.max(1,Math.round(budget*ts.length/N)), segs=[]; let cur=[];
    for(const t of ts){ if(c.gates.has(t.id)){ if(cur.length)segs.push(cur); cur=[]; segs.push([t]); } else cur.push(t); } if(cur.length)segs.push(cur);
    const free=segs.filter(x=>!(x.length===1&&c.gates.has(x[0].id))), L=free.reduce((a,x)=>a+x.length,0)||1, k=Math.max(free.length,want-(segs.length-free.length)), rows=[];
    for(const x of segs){ if(x.length===1&&c.gates.has(x[0].id))rows.push(x); else rows.push(...schA1Cut(m,x,Math.max(1,Math.round(k*x.length/L)))); }
    return {g,rows}; })}; }
function schA1Wbs(ts){ const ph=schWk(ts[0]).split('.')[0], nums=[...new Set(ts.map(schNoOf))].sort((a,b)=>a-b), parts=[];
  for(let i=0;i<nums.length;){ let j=i; while(j+1<nums.length&&nums[j+1]===nums[j]+1)j++; parts.push(j>i?`${ph}.${nums[i]}~${ph}.${nums[j]}`:`${ph}.${nums[i]}`); i=j+1; }
  return parts.length>3?`${ph}.${nums[0]}~${ph}.${nums[nums.length-1]} 중 ${nums.length}건`:parts.join(', '); }
// a row's words: the names when they fit (about 40 letters); a chain (each one follows the one before) "A → B" or "A → … → C (n건)",
// others "A 외 n건"
function schA1Name(m,ts){ if(ts.length===1)return ts[0].name; const cut=(x,n)=>x.length>n?x.slice(0,n-1)+'…':x, chain=ts.every((t,i)=>!i||schA1Chain(m,ts[i-1],t)), sep=chain?' → ':' · ', full=ts.map(t=>t.name).join(sep);
  if(full.length<=40)return full; if(!chain)return cut(ts[0].name,30)+` 외 ${ts.length-1}건`;
  return ts.length===2?cut(ts[0].name,19)+sep+cut(ts[1].name,19):cut(ts[0].name,16)+' → … → '+cut(ts[ts.length-1].name,16)+` (${ts.length}건)`; }
// a time scale: day -> mm across the given width
function schA1Scale(a,b,w){ const D=AIDCSchedule.dates, d0=D.dayNumber(a), d1=D.dayNumber(b)+1; return {a,b,d0,d1,w,x:s=>(D.dayNumber(s)-d0)/(d1-d0)*w, xe:s=>(D.dayNumber(s)+1-d0)/(d1-d0)*w}; }
function schA1Months(a,b){ const D=AIDCSchedule.dates, out=[]; let s=String(a).slice(0,8)+'01'; while(s<=b){ const n=D.addMonths(s,1); out.push({s,e:D.addDays(n,-1),y:+s.slice(0,4),m:+s.slice(5,7)}); s=n; } return out; }
// the marks of one row (bars, diamonds, labels) as SVG in mm
function schA1Marks(c,sc,list,h,opt={}){ const bh=Math.min(3.2,h*.42), y=(h-bh)/2, cy=h/2, dz=Math.min(1.75,h*.27), out=[], lab=[]; let beyond=false;
  for(const x of list){ const r=x.r; if(r.start>sc.b){ beyond=true; continue; } const x0=Math.max(0,sc.x(r.start));
    if(x.ms){ const cx=x0, f=x.gate?A1C.gate:x.done?A1C.done:A1C.ms; out.push(`<path d="M${a1n(cx)} ${a1n(cy-dz)}L${a1n(cx+dz)} ${a1n(cy)}L${a1n(cx)} ${a1n(cy+dz)}L${a1n(cx-dz)} ${a1n(cy)}Z" fill="#${f}" stroke="#fff" stroke-width=".3"/>`);
      if(opt.labels!==false)lab.push({x:cx,t:(x.gate?x.gate.code+' ':'')+a1md(r.start)}); continue; }
    const fin=r.finish>sc.b, x1=fin?sc.w:sc.xe(r.finish); if(fin)beyond=true; const w=Math.max(.6,x1-x0), fill=x.col==='cond'?'url(#a1h)':'#'+A1C[x.col];
    out.push(`<rect x="${a1n(x0)}" y="${a1n(y)}" width="${a1n(w)}" height="${a1n(bh)}" rx=".5" fill="${fill}"${x.col==='cond'?` stroke="#${A1C.out}" stroke-width=".25" stroke-dasharray=".8 .5"`:''}/>`); }
  // a label stands right of its diamond, or left of it when a bar of the row continues from there or the edge is near
  const bars=list.filter(x=>!x.ms&&x.r.start<=sc.b).map(x=>[sc.x(x.r.start),x.r.finish>sc.b?sc.w:sc.xe(x.r.finish)]);
  for(const l of lab){ const right=!(bars.some(([a,b])=>a>=l.x-.2&&a<l.x+2.5)||l.x>sc.w-14); out.push(`<text x="${a1n(right?l.x+dz+1:l.x-dz-1)}" y="${a1n(cy+.9)}" text-anchor="${right?'start':'end'}" font-size="2.35" fill="#${A1C.ink}">${esc(l.t)}</text>`); }
  if(beyond)out.push(`<path d="M${a1n(sc.w-2.4)} ${a1n(cy-1.3)}L${a1n(sc.w-.3)} ${a1n(cy)}L${a1n(sc.w-2.4)} ${a1n(cy+1.3)}Z" fill="#${A1C.navy}"/>`);
  return out.join(''); }
const A1_HATCH=`<defs><pattern id="a1h" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.4" height="1.4" fill="#F1F3F6"/><rect width=".55" height="1.4" fill="#${A1C.cond}"/></pattern></defs>`;
function schA1Grid(sc,h,lines){ return lines.map(([d,strong])=>{ const x=a1n(sc.x(d)); return `<line x1="${x}" y1="0" x2="${x}" y2="${a1n(h)}" stroke="#${strong?A1C.year:A1C.grid}" stroke-width="${strong?.3:.22}"/>`; }).join(''); }
function schA1Svg(w,h,body){ return `<svg class="a1-svg" width="${a1n(w)}mm" height="${a1n(h)}mm" viewBox="0 0 ${a1n(w)} ${a1n(h)}">${A1_HATCH}${body}</svg>`; }
// the parts every sheet has
function schA1Head(c,title,sub,cards){ return `<div class="a1-hd"><div class="a1-tt"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div class="a1-kp">${cards.map(([l,v])=>`<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div></div><div class="a1-rule"></div>`; }
function schA1Legend(c,note){ const g=c.gl.map(x=>x.code).filter(Boolean), gl=g.length?`승인게이트 ${g[0]}${g.length>1?'~'+g[g.length-1]:''}`:'승인게이트';
  const sw=(k,t)=>`<span><i style="background:#${A1C[k]}"></i>${t}</span>`, dia=(f,t)=>`<span><svg width="3.4mm" height="3.4mm" viewBox="0 0 4 4"><path d="M2 .2L3.8 2 2 3.8.2 2Z" fill="#${f}"/></svg>${t}</span>`;
  return `<div class="a1-lg"><div>${sw('cp','CP (여유 0일 이하)')}${sw('near','주의 (여유 1~14일)')}${sw('ok','여유 15일 이상')}${sw('out','운영 CP 대상 외')}${sw('done','완료')}<span><i class="h"></i>조건부(미발동)</span>${dia(A1C.gate,gl)}${dia(A1C.ms,'마일스톤')}</div><em>${esc(note)}</em></div>`; }
function schA1Foot(c,i,n){ return `<div class="a1-ft"><span>출처: ${esc(c.file||'일정 자료')} · 상태일 ${esc(c.m.plan.statusDate||'')} · 일정은 확약 전 조건부 예상일</span><span>A1 (841×594mm) · ${i} / ${n}</span></div>`; }
const A1_IW=A1.W-2*A1.X;
// ---- the summary sheet ----
function schA1Summary(c,i,n){ const D=AIDCSchedule.dates, {m}=c, all=c.phases.flatMap(g=>g.tasks).map(t=>c.info.get(t.id)), s0=all.reduce((a,x)=>x.r.start<a?x.r.start:a,'9999'), f1=all.reduce((a,x)=>x.r.finish>a?x.r.finish:a,'0000');
  let end=f1; if(c.op){ const cap=D.addMonths(c.op,7); if(cap<end)end=cap; } const months=schA1Months(s0,end), a=months[0].s, b=months[months.length-1].e;
  const COL=[40,104,18,18,15,13], LW=COL.reduce((x,y)=>x+y,0), TW=A1_IW-LW, sc=schA1Scale(a,b,TW), R=schA1Rows(c,80), nRows=R.phases.reduce((x,p)=>x+1+p.rows.length,0);
  const bodyH=A1.H-A1.T-A1.B-22-9-12-7, rh=Math.max(4.6,Math.min(7.2,bodyH/nRows)), lines=months.map(x=>[x.s,x.m===1]);
  // the scale's head: years over months
  const hy=6, years=[]; for(const x of months){ const l=years[years.length-1]; if(l&&l.y===x.y)l.e=x.e; else years.push({y:x.y,s:x.s,e:x.e}); }
  const head=schA1Svg(TW,12,years.map(y=>{ const x0=sc.x(y.s), x1=sc.xe(y.e); return `${x0>0?`<line x1="${a1n(x0)}" y1="0" x2="${a1n(x0)}" y2="12" stroke="#fff" stroke-opacity=".45" stroke-width=".3"/>`:''}${x1-x0>9?`<text x="${a1n((x0+x1)/2)}" y="4.2" text-anchor="middle" font-size="3" font-weight="700" fill="#fff">${y.y}년</text>`:''}`; }).join('')
    +`<line x1="0" y1="${hy}" x2="${a1n(TW)}" y2="${hy}" stroke="#fff" stroke-opacity=".25" stroke-width=".25"/>`+months.map(x=>{ const x0=sc.x(x.s), x1=sc.xe(x.e); return `<line x1="${a1n(x0)}" y1="${hy}" x2="${a1n(x0)}" y2="12" stroke="#fff" stroke-opacity=".25" stroke-width=".22"/><text x="${a1n((x0+x1)/2)}" y="10.3" text-anchor="middle" font-size="2.6" font-weight="700" fill="#fff">${x.m}</text>`; }).join(''));
  let rows=''; const tr=(cls,cells,svg)=>`<tr class="${cls}" style="height:${a1n(rh)}mm">${cells}<td class="tl">${svg}</td></tr>`;
  for(const P of R.phases){ const g=P.g, xs=g.tasks.map(t=>c.info.get(t.id)), ps=xs.reduce((a,x)=>x.r.start<a?x.r.start:a,'9999'), pf=xs.reduce((a,x)=>x.r.finish>a?x.r.finish:a,'0000');
    const bar=ps<=b?`<rect x="${a1n(Math.max(0,sc.x(ps)))}" y="${a1n(rh/2-.85)}" width="${a1n(Math.max(.6,(pf>b?TW:sc.xe(pf))-Math.max(0,sc.x(ps))))}" height="1.7" rx=".4" fill="#${A1C.navy}"/>`:'';
    rows+=tr('ph',`<td class="c">${esc(g.code)}</td><td class="c">${esc(schA1PhLabel(g))}</td><td class="c">${a1d(ps)}</td><td class="c">${a1d(pf)}</td><td class="c">${D.diffDays(pf,ps)+1}일</td><td></td>`,schA1Svg(TW,rh-.25,schA1Grid(sc,rh,lines)+bar));
    for(const ts of P.rows){ const xs2=ts.map(t=>c.info.get(t.id)), rs=xs2.reduce((a,x)=>x.r.start<a?x.r.start:a,'9999'), rf=xs2.reduce((a,x)=>x.r.finish>a?x.r.finish:a,'0000'), [ft,fc]=schA1Float(xs2), ms=xs2.every(x=>x.ms);
      rows+=tr('',`<td class="c w">${esc(R.grouped?schA1Wbs(ts):schWk(ts[0]))}</td><td class="c nm"><div>${esc(R.grouped?schA1Name(m,ts):ts[0].name)}</div></td><td class="c">${a1d(rs)}</td><td class="c">${a1d(rf)}</td><td class="c">${ms?0:D.diffDays(rf,rs)+1}일</td><td class="c fl ${fc}">${esc(ft)}</td>`,schA1Svg(TW,rh-.25,schA1Grid(sc,rh,lines)+schA1Marks(c,sc,xs2,rh))); } }
  const N=all.length, part=c.codes?c.phases.map(g=>g.code).join('·'):'', sub=(part?`${part} · `:'')+(R.grouped?`마스터스케줄 ${N}개 업무를 ${R.phases.length}개 단계·${nRows-R.phases.length}개 요약행으로 축약. 바 = 하위 업무 기간(색 = 운영 여유), ◆ = 마일스톤·게이트(날짜 표기).`:`업무 ${N}개 · ${R.phases.length}개 단계. 바 = 업무 기간(색 = 운영 여유), ◆ = 마일스톤·게이트(날짜 표기).`);
  const cards=[['운영개시 관리목표',c.target||'—'],['조건부 예상',c.op||'—'],['예비기간',c.reserve?c.reserve+'일':'—'],['CP 업무',(m.res.criticalCount||0)+'건'],['데이터 파일',c.fileDate||'—']];
  return `<div class="a1p">${schA1Head(c,`${c.proj} 통합 개발 일정 — ${part?part+' ':'전체 '}WBS 요약`,sub,cards)}${schA1Legend(c,`여유 = ${R.grouped?'하위 업무 중 최소 ':''}운영 총여유 · 기간 = 달력일 · ▶ = 표시 범위 밖 종료`)}
    <table class="a1t"><colgroup>${COL.map(w=>`<col style="width:${w}mm">`).join('')}<col style="width:${a1n(TW)}mm"></colgroup><thead><tr style="height:12mm"><th>WBS</th><th>작업${R.grouped?' (축약)':''}</th><th>시작</th><th>완료</th><th>기간</th><th>여유</th><th class="tl">${head}</th></tr></thead><tbody>${rows}</tbody></table>${schA1Foot(c,i,n)}</div>`; }
// ---- the detail sheets ----
const A1_DROW=9.6, A1_DPH=7.5;
function schA1Fits(p,n){ return 4+p*A1_DPH+n*A1_DROW+14*Math.ceil(n/4)<=A1.H-A1.T-A1.B-22-9-12-7-19-9; }
function schA1DetailPages(pid,codes){ const m=schModel(pid); if(!m)return []; const byStart=(a,b)=>{ const x=m.res.tasks[a.id], y=m.res.tasks[b.id]; return x.start.localeCompare(y.start)||schNoOf(a)-schNoOf(b); };
  const phs=m.phases.filter(g=>g.tasks.length&&(!codes||codes.includes(g.code))), pages=[]; let cur=null;
  for(const g of phs){ const ts=g.tasks.slice().sort(byStart); if(cur&&schA1Fits(cur.parts.length+1,cur.n+ts.length)){ cur.parts.push({g,ts}); cur.n+=ts.length; continue; }
    if(cur){ pages.push(cur); cur=null; } if(schA1Fits(1,ts.length)){ cur={parts:[{g,ts}],n:ts.length}; continue; }
    let cap=1; while(schA1Fits(1,cap+1))cap++; const k=Math.ceil(ts.length/cap), per=Math.ceil(ts.length/k);
    for(let j=0;j<k;j++)pages.push({parts:[{g,ts:ts.slice(j*per,(j+1)*per),cont:[j+1,k]}],n:Math.min(per,ts.length-j*per)}); }
  if(cur)pages.push(cur); return pages; }
function schA1Bins(a,b){ const D=AIDCSchedule.dates, out=[]; for(const x of schA1Months(a,b)){ const last=+x.e.slice(8); for(const [d0,d1] of [[1,10],[11,20],[21,last]]){ const s=x.s.slice(0,8)+String(d0).padStart(2,'0'), e=x.s.slice(0,8)+String(d1).padStart(2,'0'); if(e<a||s>b)continue; out.push({s,e,y:x.y,m:x.m,t:`${d0}~${d1}일`}); } } return out; }
function schA1Detail(c,pg,i,n){ const D=AIDCSchedule.dates, {m}=c, on=new Set(pg.parts.flatMap(x=>x.ts.map(t=>t.id))), xs=[...on].map(id=>c.info.get(id));
  const s0=xs.reduce((a,x)=>x.r.start<a?x.r.start:a,'9999'), f1=xs.reduce((a,x)=>x.r.finish>a?x.r.finish:a,'0000'), cap=D.addMonths(s0,24), end=f1<cap?f1:cap;
  const bins=schA1Bins(s0,end), a=bins[0].s, b=bins[bins.length-1].e, COL=[16,60,14,14,11,28,36,32,80,13], LW=COL.reduce((x,y)=>x+y,0), TW=A1_IW-LW, sc=schA1Scale(a,b,TW);
  const lines=bins.map(x=>[x.s,x.s.endsWith('-01')]), months=[]; for(const x of bins){ const l=months[months.length-1]; if(l&&l.y===x.y&&l.m===x.m)l.e=x.e; else months.push({y:x.y,m:x.m,s:x.s,e:x.e}); }
  const head=schA1Svg(TW,12,months.map(x=>{ const x0=sc.x(x.s), x1=sc.xe(x.e); return `${x0>0?`<line x1="${a1n(x0)}" y1="0" x2="${a1n(x0)}" y2="12" stroke="#fff" stroke-opacity=".45" stroke-width=".3"/>`:''}${x1-x0>12?`<text x="${a1n((x0+x1)/2)}" y="4.2" text-anchor="middle" font-size="2.9" font-weight="700" fill="#fff">${x.y}년 ${x.m}월</text>`:''}`; }).join('')
    +`<line x1="0" y1="6" x2="${a1n(TW)}" y2="6" stroke="#fff" stroke-opacity=".25" stroke-width=".25"/>`+bins.map(x=>{ const x0=sc.x(x.s), x1=sc.xe(x.e); return `<line x1="${a1n(x0)}" y1="6" x2="${a1n(x0)}" y2="12" stroke="#fff" stroke-opacity=".22" stroke-width=".2"/>${x1-x0>7?`<text x="${a1n((x0+x1)/2)}" y="10.2" text-anchor="middle" font-size="2.3" font-weight="600" fill="#fff">${x.t}</text>`:''}`; }).join(''));
  const wk=t=>schWk(t), rel=(list,side)=>list.filter(e=>e.active!==false).map(e=>{ const o=m.byId.get(side==='p'?e.from:e.to); return o?{o,type:e.type}:null; }).filter(Boolean);
  const relCell=l=>l.length?l.map(x=>esc(wk(x.o))+(x.type&&x.type!=='FS'?` <em>${x.type}</em>`:'')).join(', '):'<span class="g">—</span>';
  let rows='', ths=[]; const tr=(cls,cells,svg,h)=>`<tr class="${cls}" style="height:${h}mm">${cells}<td class="tl">${svg}</td></tr>`;
  for(const part of pg.parts){ const g=part.g, gx=g.tasks.map(t=>c.info.get(t.id)), ps=gx.reduce((x,y)=>y.r.start<x?y.r.start:x,'9999'), pf=gx.reduce((x,y)=>y.r.finish>x?y.r.finish:x,'0000');
    const bar=ps<=b?`<rect x="${a1n(Math.max(0,sc.x(ps)))}" y="${a1n(A1_DPH/2-.85)}" width="${a1n(Math.max(.6,(pf>b?TW:sc.xe(pf))-Math.max(0,sc.x(ps))))}" height="1.7" rx=".4" fill="#${A1C.navy}"/>`:'';
    rows+=tr('ph',`<td class="c">${esc(g.code)}</td><td colspan="9" class="pl"><b>${esc(schA1PhLabel(g))}</b><span>${ps} ~ ${pf} · ${D.diffDays(pf,ps)+1}일${part.cont?` · ${part.cont[0]}/${part.cont[1]}`:''}</span></td>`,schA1Svg(TW,A1_DPH-.25,schA1Grid(sc,A1_DPH,lines)+bar),A1_DPH);
    for(const t of part.ts){ const x=c.info.get(t.id), [ft,fc]=schA1Float([x]), pr=rel(m.pred.get(t.id)||[],'p'), su=rel(m.succ.get(t.id)||[],'s'), A=(t.roles||{}).A||'', Rr=(t.roles||{}).R||'';
      ths.push({t,x,pr,su}); const crit=t.criteria||t.conditions||'';
      rows+=tr('',`<td class="c w">${esc(wk(t))}</td><td class="c nm"><div>${esc(t.name)}</div></td><td class="c">${a1md(x.r.start)}</td><td class="c">${a1md(x.r.finish)}</td><td class="c">${x.days}일</td><td class="c sm"><div>${relCell(pr)}</div></td><td class="c sm"><div>${relCell(su)}</div></td><td class="c ro"><div>${A&&Rr?esc(A)+' / <b>'+esc(Rr)+'</b>':`<b>${esc(A||Rr||'—')}</b>`}</div></td><td class="cr"><div>${crit?esc(crit):'<span class="g">—</span>'}</div></td><td class="c fl ${fc}">${esc(ft)}</td>`,
        schA1Svg(TW,A1_DROW-.25,schA1Grid(sc,A1_DROW,lines)+schA1Marks(c,sc,[x],A1_DROW)),A1_DROW); } }
  // the key milestones and gates of the sheet: the gates first, then the other milestones, at most six, by date
  const msl=ths.filter(y=>y.x.ms), pick=msl.filter(y=>y.x.gate).concat(msl.filter(y=>!y.x.gate)).slice(0,6).sort((p,q)=>p.x.r.start.localeCompare(q.x.r.start));
  const strip=`<div class="a1-ms"><b>핵심 마일스톤·게이트</b>${pick.length?pick.map(y=>{ const R=(y.t.roles||{}), [ft]=schA1Float([y.x]); return `<div><svg width="3.4mm" height="3.4mm" viewBox="0 0 4 4"><path d="M2 .2L3.8 2 2 3.8.2 2Z" fill="#${y.x.gate?A1C.gate:A1C.ms}"/></svg><p><b>${esc((y.x.gate?y.x.gate.code+' · ':'')+wk(y.t)+' '+y.t.name)}</b><span>${esc([y.x.r.start,R.A||R.R||'',ft==='—'?'':/^[0-9]|^CP/.test(ft)?'여유 '+ft:ft].filter(Boolean).join(' · '))}</span></p></div>`; }).join(''):'<div class="none">이 장의 업무에는 마일스톤이 없습니다.</div>'}</div>`;
  const chip=(x)=>`<span class="ch${on.has(x.o.id)?'':' out'}"><b>${esc(wk(x.o))}</b> ${esc(x.o.name.length>20?x.o.name.slice(0,19)+'…':x.o.name)}${x.type&&x.type!=='FS'?` <em>${x.type}</em>`:''}</span>`;
  const links=`<div class="a1-lh"><b>선행·후속 WBS 연결 상세</b><span>(SS·FF 등 FS 외 유형만 표기 · 점선 테두리 = 이 장 밖 업무)</span></div><div class="a1-lk">${ths.map(y=>`<div class="lb"><p class="lt"><b>${esc(wk(y.t))}</b> ${esc(y.t.name)}</p><p><i class="pv">선행</i>${y.pr.length?y.pr.map(chip).join(''):'<span class="g">없음</span>'}</p><p><i class="nx">후속</i>${y.su.length?y.su.map(chip).join(''):'<span class="g">없음</span>'}</p></div>`).join('')}</div>`;
  const ph=pg.parts.map(x=>x.g), gs=c.gl.filter(x=>x.t&&on.has(x.t.id)).slice(0,2), cards=pg.parts.slice(0,3).map(x=>{ const gx=x.g.tasks.map(t=>c.info.get(t.id)); return [`${x.g.code} 기간`,`${a1d(gx.reduce((p,q)=>q.r.start<p?q.r.start:p,'9999'))} ~ ${a1d(gx.reduce((p,q)=>q.r.finish>p?q.r.finish:p,'0000'))}`]; })
    .concat(gs.map(x=>[`${x.code} ${x.title}`,x.date||'—'])).concat([['데이터 파일',c.fileDate||'—']]);
  const cont=pg.parts.length===1&&pg.parts[0].cont?` (${pg.parts[0].cont[0]}/${pg.parts[0].cont[1]})`:'';
  return `<div class="a1p">${schA1Head(c,`${c.proj} — ${ph.map(g=>g.code+' '+schA1PhName(g)).join(' / ')} 상세 일정${cont}`,`${ths.length}개 업무 일 단위 간트 · 날짜 눈금 = 매월 1~10일 · 11~20일 · 21~말일 · 정렬: 시작일 · 선행/후속의 FS는 생략, SS·FF만 표기`,cards)}${schA1Legend(c,'여유 = 운영 총여유 · 기간 = 달력일 · ▶ = 표시 범위 밖 종료')}
    <table class="a1t dt"><colgroup>${COL.map(w=>`<col style="width:${w}mm">`).join('')}<col style="width:${a1n(TW)}mm"></colgroup><thead><tr style="height:12mm"><th>WBS</th><th>작업명</th><th>시작</th><th>완료</th><th>기간</th><th>선행 WBS</th><th>후속 WBS</th><th>승인 / 실행 역할</th><th>완료기준·조건</th><th>여유</th><th class="tl">${head}</th></tr></thead><tbody>${rows}</tbody></table>
    ${strip}<div class="a1-lw">${links}</div>${schA1Foot(c,i,n)}</div>`; }
// the sheets asked for: {form:'sum'|'full', codes?: phases of the detail, noSum?: the detail alone}
function schA1Pages(pid,opt={}){ const c=schA1Ctx(pid,opt.codes); if(!c||!c.phases.length)return []; const det=opt.form==='full'?schA1DetailPages(pid,opt.codes):[], sum=!opt.noSum, n=(sum?1:0)+det.length;
  return (sum?[schA1Summary(c,1,n)]:[]).concat(det.map((pg,j)=>schA1Detail(c,pg,(sum?2:1)+j,n))); }
function schA1Css(named){ const C=A1C; return `${named?`@page a1{size:841mm 594mm;margin:0;@top-right{content:none}@bottom-left{content:none;background:none}@bottom-right{content:none}}.a1p{page:a1}`:'@page{size:841mm 594mm;margin:0}'}
.a1p{position:relative;width:841mm;height:594mm;padding:${A1.T}mm ${A1.X}mm ${A1.B}mm;box-sizing:border-box;overflow:hidden;font:8pt/1.3 Pretendard,'Noto Sans KR','Malgun Gothic',sans-serif;color:#${C.ink};text-align:left;-webkit-print-color-adjust:exact;print-color-adjust:exact;break-before:page;break-after:page;break-inside:avoid}
.a1p *{box-sizing:border-box}.a1p p{margin:0;text-align:left}
.a1-hd{display:flex;justify-content:space-between;align-items:flex-start;height:21mm;gap:10mm}.a1-tt h1{margin:0;font-size:25pt;line-height:12mm;font-weight:700;color:#${C.navy};letter-spacing:-.01em;white-space:nowrap}.a1-tt p{font-size:9.5pt;color:#555;margin-top:1.2mm}
.a1-kp{display:flex;gap:3mm;flex:none}.a1-kp div{min-width:36mm;border:.35mm solid #D3D9E3;border-radius:1.6mm;padding:2.2mm 3.2mm 2mm;background:#fff}.a1-kp span{display:block;font-size:7.5pt;color:#555;white-space:nowrap}.a1-kp b{display:block;font-size:13.5pt;line-height:1.25;color:#${C.navy};white-space:nowrap}
.a1-rule{height:.8mm;background:#${C.navy};margin:1mm 0 0}
.a1-lg{display:flex;justify-content:space-between;align-items:center;height:9mm;font-size:7.5pt;color:#333}.a1-lg>div{display:flex;gap:6mm;align-items:center}.a1-lg span{display:inline-flex;align-items:center;gap:1.6mm;white-space:nowrap}.a1-lg i{display:inline-block;width:10mm;height:2.6mm;border-radius:.5mm}.a1-lg i.h{background:repeating-linear-gradient(45deg,#${C.cond} 0 .5mm,#F1F3F6 .5mm 1.1mm);outline:.25mm dashed #${C.out}}.a1-lg em{font-style:normal;font-size:7.5pt;color:#333}
table.a1t{border-collapse:collapse;table-layout:fixed;width:${A1_IW}mm;margin:0}.a1t th{background:#${C.navy};color:#fff;font-size:8.5pt;font-weight:700;text-align:center;padding:0;border:0;border-right:.25mm solid rgba(255,255,255,.18)}.a1t th.tl{border-right:0}
.a1t td{padding:0 1.4mm;border-bottom:.2mm solid #${C.line};border-right:.2mm solid #${C.line};vertical-align:middle;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.a1t td.c{text-align:center}.a1t td.tl{padding:0;border-right:0;line-height:0}
.a1t td.w{font-size:7pt;color:#444}.a1t.dt td.w{font-size:8.5pt;font-weight:700;color:#${C.ink}}.a1t td.nm>div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.a1t.dt td.nm>div,.a1t.dt td.sm>div,.a1t.dt td.ro>div,.a1t.dt td.cr>div{white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;word-break:keep-all;overflow-wrap:anywhere}
.a1t.dt td.nm{font-size:8.5pt}.a1t.dt td.sm{font-size:7pt;color:#333;line-height:1.25}.a1t.dt td.ro{font-size:7.5pt;line-height:1.25}.a1t.dt td.cr{font-size:7pt;line-height:1.3;color:#333;white-space:normal}.a1t em{font-style:normal;font-weight:700;color:#${C.tag};font-size:6.5pt}
.a1t tr.ph td{background:#${C.band};font-weight:700;font-size:9pt}.a1t tr.ph td.tl{background:#${C.band}}.a1t td.pl{text-align:left;padding-left:2mm}.a1t td.pl b{font-size:9.5pt;color:#${C.navy}}.a1t td.pl span{font-weight:400;font-size:7.5pt;color:#555;margin-left:3mm}
.a1t td.fl{font-weight:700}.a1t .cp{color:#${C.cp}}.a1t .near{color:#${C.near}}.a1t .ok{color:#${C.ok}}.a1t .done{color:#${C.done}}.a1t .grey,.a1p .g{color:#9AA1AD;font-weight:400}
.a1-svg{display:block;font-family:Pretendard,'Noto Sans KR','Malgun Gothic',sans-serif}
.a1-ft{position:absolute;left:${A1.X}mm;right:${A1.X}mm;bottom:${A1.B-1}mm;display:flex;justify-content:space-between;font-size:7pt;color:#777}
.a1-ms{display:flex;gap:2.4mm;margin-top:3mm;height:13mm}.a1-ms>b{flex:none;width:31mm;background:#${C.navy};color:#fff;font-size:8pt;display:flex;align-items:center;justify-content:center;border-radius:1mm}.a1-ms>div{flex:1;min-width:0;display:flex;gap:1.8mm;align-items:center;border:.25mm solid #D3D9E3;border-radius:1mm;padding:0 2.2mm}.a1-ms>div svg{flex:none}.a1-ms p{min-width:0}.a1-ms p b{display:block;font-size:7.5pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.a1-ms p span{display:block;font-size:6.8pt;color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.a1-ms .none{color:#999;font-size:7.5pt}
.a1-lw{position:absolute;left:${A1.X}mm;right:${A1.X}mm;bottom:${A1.B+5}mm;border:.25mm solid #C9D0DB;border-radius:1mm;overflow:hidden}
.a1-lh{background:#${C.navy};color:#fff;height:7mm;display:flex;align-items:center;gap:3mm;padding:0 3mm;font-size:8.5pt}.a1-lh span{font-size:7pt;opacity:.8}
.a1-lk{column-count:4;column-gap:6mm;column-fill:balance;padding:2.5mm 3mm;font-size:6.8pt;line-height:1.45;overflow:hidden}.a1-lk[data-s="1"]{font-size:6.2pt}.a1-lk[data-s="2"]{font-size:5.7pt}.a1-lk[data-s="3"]{font-size:5.2pt}
.a1-lk .lb{break-inside:avoid;margin-bottom:1.8mm}.a1-lk p{margin:0 0 .4mm}.a1-lk .lt{font-size:1.06em}.a1-lk .lt b{color:#${C.navy}}.a1-lk i{display:inline-block;font-style:normal;color:#fff;font-weight:700;font-size:.92em;padding:0 1mm;border-radius:.6mm;margin-right:1.2mm}.a1-lk i.pv{background:#7B8494}.a1-lk i.nx{background:#${C.ok}}
.a1-lk .ch{display:inline-block;border:.2mm solid #C3CAD6;border-radius:.6mm;padding:0 1mm;margin:0 1mm .5mm 0;white-space:nowrap}.a1-lk .ch.out{border-style:dashed}.a1-lk .ch b{color:#${C.ink}}.a1-lk .ch em{font-style:normal;font-weight:700;color:#${C.tag}}
@media screen{.a1p{margin:0 auto 10mm;box-shadow:0 0 0 .3mm #ccc}}`; }
// the link sections share the room left below the table: what does not fit is written smaller (measured once the sheets stand)
function schA1Fit(d){ for(const lw of d.querySelectorAll('.a1-lw')){ const p=lw.closest('.a1p'), ms=p&&p.querySelector('.a1-ms'), lk=lw.querySelector('.a1-lk'); if(!ms||!lk)continue;
    const top=ms.getBoundingClientRect().bottom-p.getBoundingClientRect().top+2.5*3.78, room=p.getBoundingClientRect().height-top-(A1.B+5)*3.78; lw.style.height=Math.max(20,room)+'px'; lk.style.height=Math.max(10,room-7*3.78-2)+'px';
    for(let s=1;s<=3&&lk.scrollWidth>lk.clientWidth+2;s++)lk.dataset.s=String(s); } }
function schA1Doc(pid,opt,font){ const pages=schA1Pages(pid,opt); if(!pages.length)return ''; const c=PROJECTS[pid]||{};
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${esc(schXFileName(c,['act']))}</title><style>${font||''}html,body{margin:0;padding:0;background:#fff}${schA1Css(false)}<\/style><\/head><body>${pages.join('')}<\/body><\/html>`; }
function schA1Print(pid,opt){ const m=schModel(pid); if(!m||!m.plan.tasks.length){ toast('내보낼 일정이 없습니다.',2600); return; } schPrintFrame(font=>schA1Doc(pid,opt||{form:'sum'},font),'인쇄 창이 열립니다. 대상에서 ‘PDF로 저장’을 고르면 A1 가로 PDF가 됩니다.'); }
