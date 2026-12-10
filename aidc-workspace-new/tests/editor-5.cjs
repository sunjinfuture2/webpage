// Body editor v2, third round — version history, comments on a block, synced blocks, item lists, date reminders, backlinks.
const { chromium, sleep, check, newUser, done } = require('./h.cjs');
const sfx = Date.now().toString(36).slice(-5);
(async () => {
  const browser = await chromium.launch();
  const A = await newUser(browser, 'EDJ', '이력 검수'); const B = await newUser(browser, 'EDK', '둘째 이력'); const p = A.page, q = B.page; const kb = p.keyboard;
  const ev = (f, a) => p.evaluate(f, a); const evB = (f, a) => q.evaluate(f, a);
  const doc = () => ev(() => NB[S.panel || S.full].inst.editor.state.doc.toString());
  // the block menu keeps the less used entries under 더보기 since 2026-11-30 ("Simplify block menu"): an entry that is not in the open menu is looked for there
  const menuPick = async (label, pg) => { const P = pg || p, it = `.nb-pop .nb-it:has(b:text-is("${label}"))`, more = '.nb-pop .nb-it:has(b:text-is("더보기"))'; await P.locator('.nb-pop .nb-it').first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => { }); if (!(await P.locator(it).count()) && await P.locator(more).count()) { await P.click(more); await sleep(200); } await P.click(it); await sleep(220); };
  const make = async (title, html, type) => { const id = await ev(([t, ty]) => { const it = newItem(ty || 'research'); it.title = t; openPanel(it.id); return it.id; }, [title, type]); await sleep(350);
    await ev(x => { const e = NB[S.panel].inst.editor; e.commands.setContent(x); e.commands.focus('end'); }, html); await sleep(150); await p.click('#panel-pin [data-ed="publish"]'); await sleep(900); return id; };
  const editSave = async (pg, id, text) => { await pg.evaluate(i => openPanel(i), id); await sleep(350); await pg.click('#panel-pin [data-ed="edit"]'); await sleep(450); await pg.locator('#panel-pin .ProseMirror').click(); await pg.keyboard.press('Control+End'); await pg.keyboard.type(text); await sleep(120); await pg.click('#panel-pin [data-ed="save"]'); await sleep(900); };
  const api = (pg, path) => pg.evaluate(async u => { const r = await apiFetch(u); return { status: r.status, body: await r.json().catch(() => null) }; }, path);

  console.log('— version history');
  const v1 = await make('버전 ' + sfx, '<p>첫 내용</p>');
  let vs = (await api(p, '/api/versions?item=' + v1)).body.versions;
  check('HIST publishing keeps the first version', vs.length === 1 && vs[0].employee === 'EDJ' && vs[0].kind === 'save', vs);
  await editSave(p, v1, ' 그리고 곧바로 고침'); vs = (await api(p, '/api/versions?item=' + v1)).body.versions;
  check('HIST a save by the same member within a minute is the same version', vs.length === 1, vs);
  await sleep(700); await editSave(q, v1, ' 둘째 멤버가 덧붙임'); vs = (await api(p, '/api/versions?item=' + v1)).body.versions;
  check('HIST a save by another member is a new version (newest first, no bodies in the list)', vs.length === 2 && vs[0].employee === 'EDK' && vs[1].employee === 'EDJ' && vs[0].body === undefined && vs[0].size > 0, vs);
  const one = (await api(p, '/api/version?id=' + vs[1].id)).body.version;
  check('HIST one version carries the title and the body as saved', /첫 내용 그리고 곧바로 고침/.test(one.body) && !/둘째 멤버/.test(one.body) && one.title === '버전 ' + sfx && one.ed === 2, one);
  await sleep(600); await ev(i => openPanel(i), v1); await sleep(400); await p.click('#panel-pin [data-ed="docmenu"]'); await sleep(250); await menuPick('버전 기록'); await sleep(700);
  check('HIST “버전 기록” in the ⋯ menu opens the list with a preview of the newest', await ev(() => { const h = document.querySelector('.nb-hist'); return !!h && h.querySelectorAll('.nb-hist-it').length === 2 && /둘째 멤버가 덧붙임/.test(h.querySelector('.nb-hist-view').textContent) && h.querySelector('.nb-hist-head .pri').disabled; }), await ev(() => (document.querySelector('.nb-hist') || {}).textContent));
  await p.click('.nb-hist-it:nth-child(2)'); await sleep(500);
  check('HIST choosing an older version shows it, read-only', await ev(() => { const v = document.querySelector('.nb-hist-view'); return /첫 내용 그리고 곧바로 고침/.test(v.textContent) && !/둘째 멤버/.test(v.textContent) && !v.querySelector('[contenteditable="true"]') && !document.querySelector('.nb-hist-head .pri').disabled; }));
  await p.click('.nb-hist-head .pri'); await sleep(1200);
  check('HIST “이 버전으로 되돌리기” puts that body back and closes the window', await ev(i => !document.querySelector('.nb-hist') && /첫 내용 그리고 곧바로 고침/.test(item(i).body) && !/둘째 멤버/.test(item(i).body), v1));
  vs = (await api(p, '/api/versions?item=' + v1)).body.versions;
  check('HIST …and the body it replaced stays in the history', vs.length === 3 && vs[0].employee === 'EDJ', vs);
  await sleep(800); check('HIST the other member sees the restored body', await evB(i => !/둘째 멤버/.test(ITEMS.find(x => x.id === i).body), v1));
  const dr = await ev(t => { const it = newItem('research'); openPanel(it.id); return it.id; }); await sleep(300); await p.click('#panel-pin .ititle'); await kb.type('초안 ' + sfx); await p.click('#panel-pin .ProseMirror'); await kb.type('초안 본문'); await p.click('#panel-close'); await sleep(1300);
  const d1 = await api(q, '/api/versions?item=' + dr), d2 = await api(p, '/api/versions?item=' + dr);
  check('HIST a draft has no history and another member cannot ask for it', d1.status === 404 && d2.status === 200 && d2.body.versions.length === 0, [d1, d2]);
  // an item of the first editor that has no history yet (earlier runs against the same database may have used some)
  const seedId = await ev(async () => { for (const x of ITEMS.filter(y => y.status === 'published' && y.type === 'research' && !y.agent && !y.arch && y.body && !y.ed && !/검수|버전/.test(y.title || '') && !otherLock('item:' + y.id))) { const d = await (await apiFetch('/api/versions?item=' + x.id)).json(); if (d.versions && !d.versions.length) return x.id; } return null; });
  const seedBody = await ev(i => item(i).body, seedId); await editSave(p, seedId, ' (검수 중 덧붙임)');
  vs = (await api(p, '/api/versions?item=' + seedId)).body.versions;
  check('HIST the first change of an item written earlier also keeps what was there before', vs.length === 2 && vs[1].kind === 'base' && vs[0].kind === 'save', vs);
  const baseV = (await api(p, '/api/version?id=' + vs[1].id)).body.version;
  check('HIST …exactly as it was (first-editor body)', baseV.body === seedBody && baseV.ed === 0);
  await ev(([i, b]) => { const it = item(i); it.body = b; delete it.ed; delete it.bodyV1; }, [seedId, seedBody]); await sleep(900);

  console.log('— comments on a block');
  const c1 = await make('블록 댓글 ' + sfx, '<p>첫째 문단입니다.</p><p>둘째 문단입니다.</p>');
  await p.hover('#panel-pin .ibody[data-nb="read"] .nb-doc p:nth-of-type(2)'); await sleep(200);
  await ev(() => rerenderItem(S.panel));
  await p.locator('#panel-pin .nb-cadd').waitFor({state:'visible'});
  check('CMT the comment button stays beside the hovered block after a shared redraw', await ev(() => {
    const button = document.querySelector('#panel-pin .nb-cadd'), block = document.querySelector('#panel-pin .nb-doc p:nth-of-type(2)');
    return !button.hidden && Math.abs(button.getBoundingClientRect().top - block.getBoundingClientRect().top) <= 1;
  }));
  await p.click('#panel-pin .nb-cadd'); await sleep(250); await kb.type('여기 숫자 확인 부탁드립니다'); await kb.press('Enter'); await sleep(500);
  const bid = await ev(i => { const c = (item(i).comments || [])[0]; return c && c.block; }, c1);
  check('CMT the comment is stored on the item with the block id and its words', await ev(i => { const c = (item(i).comments || [])[0]; return !!c && !!c.block && c.quote === '둘째 문단입니다.' && c.text === '여기 숫자 확인 부탁드립니다' && c.authorId === 'EDJ'; }, c1));
  check('CMT the block gets a marker with the number of open comments', await ev(() => { const b = document.querySelector('#panel-pin .ibody[data-nb="read"] .nb-cbadge'); return !!b && b.textContent.includes('1') && b.nextElementSibling.textContent === '둘째 문단입니다.'; }));
  check('CMT it also appears in the item\'s comment list with the quoted words', await ev(() => { const c = document.querySelector('#panel-pin .cmt-list .c'); return !!c && c.querySelector('.cquote').textContent === '둘째 문단입니다.' && /확인 부탁/.test(c.textContent); }));
  await sleep(1200); await evB(i => openPanel(i), c1); await sleep(700);
  check('CMT the other member sees the marker', await evB(() => !!document.querySelector('#panel-pin .ibody[data-nb="read"] .nb-cbadge')));
  await q.click('#panel-pin .ibody[data-nb="read"] .nb-cbadge'); await sleep(250); await q.keyboard.type('확인했습니다'); await q.keyboard.press('Enter'); await sleep(1500);
  check('CMT a reply from the other member arrives, and the writer is notified in the inbox', await ev(i => (item(i).comments || []).length === 2 && notifications().some(n => n.item === i && n.who === 'EDK' && /확인했습니다/.test(n.text)), c1));
  await ev(i => openPanel(i), c1); await sleep(400);
  check('CMT the marker now says 2', await ev(() => (document.querySelector('#panel-pin .nb-cbadge') || {}).textContent.includes('2')));
  await p.click('#panel-pin .cmt-list .c .cquote');
  check('CMT clicking the quoted words in the list goes to the block', await p.waitForFunction(b => { const t = document.querySelector(`#panel-pin .nb-doc [data-id="${b}"]`); return !!t && t.classList.contains('nb-flash'); }, bid, { timeout: 1500 }).then(() => true, () => false));
  await p.click('#panel-pin [data-ed="edit"]'); await sleep(500);
  check('CMT while editing the marker sits beside the block as well', await ev(() => { const b = document.querySelector('#panel-pin .ProseMirror .nb-cbadge'); return !!b && b.textContent.includes('2'); }));
  await ev(() => NB[S.panel].inst.focus('start')); await kb.press('Control+/'); await sleep(250); await menuPick('댓글'); await kb.type('수정 중에 단 댓글'); await kb.press('Enter'); await sleep(400); await kb.press('Escape'); await sleep(200);
  check('CMT the block menu adds a comment while editing', await ev(i => (item(i).comments || []).length === 3 && document.querySelectorAll('#panel-pin .ProseMirror .nb-cbadge').length === 2, c1));
  await p.click('#panel-pin [data-ed="cancel"]'); await sleep(900);
  check('CMT 취소 of the edit keeps the comment', await ev(i => !item(i).editing && (item(i).comments || []).some(c => c.text === '수정 중에 단 댓글'), c1));
  await sleep(1000); check('…and it reaches the other member', await evB(i => (ITEMS.find(x => x.id === i).comments || []).some(c => c.text === '수정 중에 단 댓글'), c1));
  await p.click('#panel-pin .ibody[data-nb="read"] .nb-cbadge >> nth=1'); await sleep(250); await p.click('.nb-cbox button:has-text("해결")'); await sleep(500);
  check('CMT “해결” closes the thread: the marker goes, the comments stay marked as resolved', await ev(([i, b]) => document.querySelectorAll('#panel-pin .ibody[data-nb="read"] .nb-cbadge').length === 1 && item(i).comments.filter(c => c.block === b).every(c => c.resolved) && document.querySelectorAll('#panel-pin .cmt-list .c.resolved').length === 2, [c1, bid]));

  console.log('— synced block');
  const s1 = await make('동기화 원본 ' + sfx, '<p>원본 문장</p><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p>원본 할 일</p></li></ul>');
  await p.click('#panel-pin [data-ed="edit"]'); await p.waitForFunction(id=>S.panel===id && !!NB[id]?.inst?.editor,s1); await ev(() => NB[S.panel].inst.focus('start')); await kb.press('Control+/'); await sleep(250); if (!(await p.locator('.nb-pop .nb-it').count())) { await sleep(400); await ev(() => NB[S.panel].inst.focus('start')); await kb.press('Control+/'); await sleep(250); }   // the key pressed in the moment the edit starts can land before the editor has the caret
  await menuPick('동기화 블록으로 복사'); await p.click('#panel-pin [data-ed="cancel"]'); await sleep(600);
  const t1 = await ev(t => { const it = newItem('research'); it.title = t; openPanel(it.id); return it.id; }, '동기화 사본 ' + sfx); await sleep(350); await p.click('#panel-pin .ProseMirror'); await kb.type('위 문단'); await kb.press('Enter'); await kb.type('/'); await sleep(120); await kb.type('동기화'); await sleep(250); await menuPick('동기화 블록'); await sleep(300);
  check('SYNC "/동기화" puts in a block that shows the copied block of the other item', /synced/.test(await doc()) && await ev(() => { const d = document.querySelector('#panel-pin .ProseMirror .nb-synced'); return !!d && /원본 문장/.test(d.querySelector('.nb-synced-b').textContent) && /원본: 동기화 원본/.test(d.querySelector('.nb-synced-src').textContent); }), await doc());
  check('SYNC only the reference is stored, not a copy of the content', await ev(i => { const h = NB[S.panel].inst.getHTML(); return new RegExp('<div[^>]*data-type="synced"[^>]*data-item="' + i + '"[^>]*data-block="b\\w+"[^>]*></div>').test(h) && !/원본 문장/.test(h); }, s1), await ev(() => NB[S.panel].inst.getHTML()));
  await p.click('#panel-pin [data-ed="publish"]'); await sleep(900);
  check('SYNC read mode shows the source block', await ev(() => /원본 문장/.test((document.querySelector('#panel-pin .ibody[data-nb="read"] .nb-synced-b') || {}).textContent || '')));
  await editSave(p, s1, ' — 고쳐 씀'); await ev(() => { const e = 0; void e; }); await ev(i => openPanel(i), s1); await sleep(300);
  await ev(i => { const it = item(i); const d = new DOMParser().parseFromString('<body>' + it.body, 'text/html').body; d.querySelector('p').textContent = '원본 문장을 고쳤습니다'; it.body = d.innerHTML; it.updatedAt = new Date().toISOString(); }, s1); await sleep(1300);
  await ev(i => openPanel(i), t1); await sleep(500);
  check('SYNC a change of the source shows in the synced block', await ev(() => /원본 문장을 고쳤습니다/.test(document.querySelector('#panel-pin .ibody[data-nb="read"] .nb-synced-b').textContent)));
  await evB(i => openPanel(i), t1); await sleep(700);
  check('SYNC …for the other member too', await evB(() => /원본 문장을 고쳤습니다/.test((document.querySelector('#panel-pin .ibody[data-nb="read"] .nb-synced-b') || {}).textContent || '')));
  await p.click('#panel-pin .ibody[data-nb="read"] .nb-synced-src'); await sleep(900);
  check('SYNC “원본” opens the source item at that block', await ev(i => S.panel === i && !!document.querySelector('#panel-pin .nb-doc .nb-flash'), s1));
  await ev(async i => { await trashItem(item(i)); }, s1); await sleep(700); await ev(i => openPanel(i), t1); await sleep(500);
  check('SYNC when the source is gone the block says so instead of showing stale content', await ev(() => /원본 블록을 찾을 수 없습니다/.test(document.querySelector('#panel-pin .ibody[data-nb="read"] .nb-synced').textContent)));

  console.log('— item list');
  await ev(t => { newItem('action', { title: t, proj: 'pangyo', status: 'published' }); }, '목록 액션 ' + sfx); await ev(() => sharedFlush(true)); await sleep(300);   // the demo actions are gone (2026-11-20): one of our own to list and open
  await ev(t => { const it = newItem('research'); it.title = t; openPanel(it.id); }, '목록 ' + sfx); await sleep(350); await p.click('#panel-pin .ProseMirror'); await kb.type('/'); await sleep(120); await kb.type('항목'); await sleep(250); await menuPick('항목 목록'); await sleep(300);
  const want = await ev(() => ({ all: ITEMS.filter(x => x.status !== 'trash' && x.status !== 'new' && isPub(x) && !x.arch).length, action: ITEMS.filter(x => isPub(x) && !x.arch && x.type === 'action').length }));
  check('LIST "/항목 목록" shows the items of the workspace', /itemList/.test(await doc()) && await ev(w => { const d = document.querySelector('#panel-pin .ProseMirror .nb-itemlist'); return !!d && d.querySelector('.nb-il-n').textContent === w.all + '건' && d.querySelectorAll('.nb-il-r').length === Math.min(10, w.all); }, want), want);
  await p.click('#panel-pin .ProseMirror .nb-il-cfg'); await sleep(200); await menuPick('종류'); await menuPick('액션아이템'); await sleep(300);
  check('LIST ⚙ narrows it by kind (one undo step)', await ev(w => { const d = document.querySelector('#panel-pin .ProseMirror .nb-itemlist'); return d.querySelector('.nb-il-n').textContent === w.action + '건' && /액션아이템/.test(d.querySelector('.nb-il-f').textContent) && NB[S.panel].inst.editor.state.doc.firstChild.attrs.kind === 'action'; }, want));
  check('LIST only the conditions are stored', await ev(() => /<div[^>]*data-type="itemList"[^>]*data-kind="action"[^>]*><\/div>/.test(NB[S.panel].inst.getHTML())), await ev(() => NB[S.panel].inst.getHTML()));
  await p.click('#panel-pin [data-ed="publish"]'); await sleep(900);
  const firstRow = await ev(() => { const r = document.querySelector('#panel-pin .ibody[data-nb="read"] .nb-il-r'); return r ? r.querySelector('.nb-il-ti').textContent : null; });
  await p.click('#panel-pin .ibody[data-nb="read"] .nb-il-r'); await sleep(600);
  check('LIST in read mode a row opens that item', !!firstRow && await ev(t => { const it = item(S.panel); return !!it && normT(it.title).split('\n')[0] === t && it.type === 'action'; }, firstRow), firstRow);

  console.log('— date reminder, backlinks');
  const r1 = await ev(t => { const it = newItem('research'); it.title = t; openPanel(it.id); return it.id; }, '알림 ' + sfx); await sleep(350); await p.click('#panel-pin .ProseMirror'); await kb.type('마감 '); await kb.type('/'); await sleep(120); await kb.type('날짜'); await sleep(250); await menuPick('날짜'); await sleep(250);
  await p.click('#panel-pin .ProseMirror .datechip'); await sleep(250); await menuPick('알림'); await menuPick('당일'); await sleep(250);
  check('REMIND a date can carry a reminder; it is stored on the date with who asked for it', await ev(() => /data-remind="0" data-by="EDJ"/.test(NB[S.panel].inst.getHTML())), await ev(() => NB[S.panel].inst.getHTML()));
  await kb.press('Escape'); await ev(([i, l]) => { NB[S.panel].inst.editor.chain().focus('end').insertContent([{ type: 'text', text: ' 참고 ' }, { type: 'pageLink', attrs: { item: i, label: l } }]).run(); }, [v1, '버전 ' + sfx]); await sleep(150);
  await p.click('#panel-pin [data-ed="publish"]'); await sleep(900);
  check('REMIND on the day it shows in the inbox of the member who set it', await ev(i => notifications().some(n => n.item === i && n.kind === 'remind' && n.date === TODAY), r1));
  await sleep(1200); check('REMIND …and not in the inbox of a member who has nothing to do with the item', await evB(i => !!ITEMS.find(x => x.id === i) && !notifications().some(n => n.item === i && n.kind === 'remind'), r1));
  await ev(() => { openModal && openModal('inbox'); }); await sleep(500);
  check('REMIND the inbox line reads as a reminder', await ev(() => [...document.querySelectorAll('.inb .ln')].some(l => /알림/.test(l.textContent) && /오늘입니다/.test(l.textContent))), await ev(() => [...document.querySelectorAll('.inb .ln')].map(l => l.textContent).slice(0, 3)));
  await ev(() => { closeModal && closeModal(); }); await sleep(200);
  await ev(i => openPanel(i), v1); await sleep(400); await p.click('#panel-pin [data-ed="docmenu"]'); await sleep(250);
  check('BACKLINK the ⋯ menu lists the items that link to this one', await ev(() => [...document.querySelectorAll('.nb-docmenu .nb-it b')].some(b => b.textContent === '이 글을 링크한 글 1개')), await ev(() => [...document.querySelectorAll('.nb-docmenu .nb-it b')].map(b => b.textContent)));
  await menuPick('이 글을 링크한 글 1개'); await p.click('.nb-pop .nb-it:has(b:has-text("알림 "))'); await sleep(500);
  check('BACKLINK choosing one opens it', await ev(i => S.panel === i, r1));

  console.log('— cleaning up');
  await ev(async s => { for (const it of ITEMS.filter(x => (x.title || '').includes(s))) await trashItem(it); }, sfx); await sleep(900);
  check('no page errors', !A.errs.length && !B.errs.length, [...A.errs, ...B.errs].slice(0, 4));
  await browser.close(); done();
})().catch(e => { console.error(e); process.exit(1); });
