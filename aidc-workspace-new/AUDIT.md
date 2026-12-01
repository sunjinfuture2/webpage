# Administrator audit log (2026-11-30)

Based on 감사로그_UI_개발명세서.pdf. The existing teamspace feature remains removed.

Implemented: read-only User/Event/Date list; KST presets and custom date range; user and role multiselect; grouped event filter; target, department, result, risk and IP filters; search; 10/20/50/100 rows and stable numbered pagination; detail panel; target navigation; clipboard and request-related activity; current-filter/all CSV, XLSX and JSON exports with optional device fields.

Server: owner/admin-only audit routes; owner-only retention and collection policy; separate indexed SQLite audit_events table; event-time identity snapshot; immutable update trigger; retention-limited cleanup; deterministic migration of existing compact history. Current mutations, comments, account/session, file, page views, AI requests and denied record changes are recorded by server hooks. Existing history cannot provide absent before/after or original identity/IP data and is labeled accordingly. No document bodies or authentication secrets are copied.

The UI exposes only events actually recorded. Unsupported password/MFA, teamspace and external integrations are not simulated. Phase 3 anomaly rules, scheduled backup and external SIEM integration are not implemented. Anonymous failed authentication without a valid employee ID is anonymous. Department is captured only when actually present.

Validation: focused SQLite service checks, actual app with bundled Worker on an isolated native SQLite adapter, browser filter/pagination/detail/member-denial/reload checks, XLSX and JSON download inspection. Full regression suites not run. Local build used the same-version esbuild WASM implementation due to native executable filesystem limitations; CI runs the standard npm build. No production business records used for tests.

## The looks (2026-12-01, fifty-third round)

Owner: "설정에 감사로그 디자인을 우리 디자인 톤앤매너에 맞게 필터, 검색창 등등 수정하고, 본문쪽도 지금 가시성떨어지니까 우리
디자인법칙에 맞게 보여지게 해줘." Only how the pane is drawn changed (mypage/30-audit.js, mypage/audit.css, a block at the end of
schedule/mobile.css); the filters, the requests and the export are what they were.

- The pane is one of the my page's: `.pane > .mpp.aud-wrap` with `.mp-hd` (title, the number of records as `.cnt`, 운영 설정 /
  내보내기 as `.mp-btn`), `.mp-desc`, `.mp-tools`, and the list as `.mp-tbl` so that it takes the tables' common paint
  (TABLE_VISUAL_THEME). Do not give it colours or buttons of its own again.
- Pickers: 날짜 · 사용자 · 이벤트 · 추가 필터 are `details.aud-drop` whose summary is a `.mp-sel` with the site's chevron; a picker
  that holds a condition is bold and names it (최근 7일, 사용자 2, 이벤트 3, 추가 필터 1). One list is open at a time; a press
  elsewhere in the pane closes it. The lists look like `.pop` (search field, captions, check rows; the groups of events fold by
  their own button — `AUD.openCats` — so ticking a group does not fold it).
- The conditions asked for stand as tags under the pickers (`.aud-tag`, the look of `.sch-chip`), each with an x that takes that
  one away (`data-aud-clear`); 필터 초기화 shows only while there is one. 관련 활동 (the `related` filter) can be taken away there.
- Search: `.aud-q` — the my page's field with the site's magnifier and the x that empties it (the browser's own x is hidden).
- Rows: 사용자 (the site's avatar, name, role as `.tag`, mail below) · 이벤트 (what was changed below) · 대상 (a link where it can
  be opened, underlined on hover; "-" light grey where there is none) · 결과 (성공 grey, 실패 / 접근 거부 red, 주의 / 중요 as a
  small framed mark) · 일시 (the day through dateDot, the time below — Korean time; the old "… KST" line is the cell's title and
  what is copied / exported) · three pictograms (상세, 복사, 관련 활동). The whole row opens the sheet.
- Pages: the site's pager (first / last, ten numbers at a time; `data-aud-page`) in the middle, "n개씩" at the left.
- The sheet of an event and the two windows (내보내기, 운영 설정) hang from `.aud-pin` — a line that sticks to the top of the pane —
  and are as tall as the pane (`--aud-h`, audPin), so they stand where the member looks however far the list was moved. The sheet
  groups the same 21 values (이벤트 · 사용자 · 대상 · 변경 내용 · 접속 환경); a value nobody recorded is light grey. The windows use
  the my page's segmented choice (`.aud-seg`, radios inside) and its switch (`.aud-sw`, a checkbox).
- Esc closes a window, then a list, then the sheet, before the settings window itself (audEsc, a capture listener on window).
- Dark mode needs no rule (the whole page is turned by `html.dark`; the avatar is `.avatar.pic`, already on the list of pictures).
  The earlier `html.dark .aud-*` rules were taken out: they painted the pane light inside the dark window.
- Looked at in a browser: 1920 wide, a 1366 wide window, a phone (390), dark mode; filters, tags, sorting, pages, the sheet from a
  row far down the list, copy, related, both windows. tests/mypage-1.cjs was brought in step (it still read `#aud-list`) and not run.

