# WorkSpace x Schedule

How the master schedule of a project is part of the WorkSpace project page. Written 2026-11-19 from the owner's brief
(design file 261118 and "AIDC WorkSpace x Schedule 통합 서비스 상세 설계서 v1.0") and the answers they gave that day.

## What the owner decided

| Question | Decision |
| --- | --- |
| How to roll out | Preview first: same site and data, the combined page only for a browser that opened `?v=2`. Switch the default when the owner has looked at it. |
| Existing action items of Pangyo | Kept. They are the group "일정 미연결 액션" under the list until somebody picks a task in 개발 단계. |
| Assignees (the source plan has roles, no names) | Show the executing role (R) in grey until a member is assigned. |
| Logo | Stays "AIDC WorkSpace". |
| Phase progress | Own rule: importance + milestone + duration (schedule/progress.ts). |
| 금일 액션 / the number beside a date | Tasks under way that day plus, from today on, late unfinished ones. |
| 업무 로드맵 | Gone from every project page in the combined version. The stored record is not touched. |
| Main page | Action table in the new form, with the Pangyo tasks that are under way or due within 30 days. |

Decided without asking (told to the owner): the schedule is shared and stored on the server; changes apply at once with
undo; 근거 및 확약 is one table over the six evidence sheets; the filter row the design copied onto the procurement
table is not used there; project links (portfolio) wait until a second project has a schedule; the power route stays 9,800 kW.

## Files

- `schedule/core/*.ts`: the Schedule app's core, unchanged (engine, commands, seed conversion, network layout). Do not edit.
- `schedule/overlay.ts`: source plan + overrides -> plan (`applyOverrides`), plan -> overrides (`diffPlans`, `overrideChanges`).
- `schedule/progress.ts`: the weighted progress rule and the default importance.
- `schedule/index.ts`: `window.AIDCSchedule`.
- `schedule/ui/*.js`: page code, concatenated in file-name order into one inline script after the app's own scripts. It shares the page's globals (S, ITEMS, $, esc, menuPop, datePick, ...). Every name starts with `sch` / `SCH`.
  - `00-state.js` preview switch, loading, the calculated model (`schModel`), `schCommit` / `schSet` / undo, formatters, the stand-in item of a task.
  - `10-actions.js` the 액션 section: tabs, filters, list, gantt (`schGanttBuild`).
  - `20-network.js` 관계도.
  - `30-panel.js` the block of a task in the item panel (정보 / 연결된 아이템), field editors, linking an action item to a task.
  - `40-sections.js`, `45-section-edits.js` 운영개시 예상, 외부설비 조달 · 승인게이트 · 근거 및 확약 and their panels (`schPanelHtml`, ids `sp-` / `sg-` / `se-` / `st-<project>-…`).
  - `50-calendar.js` action counts in the calendar and the day list. `55-main.js` the main page's action table.
  - `60-tools.js` 프로젝트 도구: backup (the Schedule app's JSON), CSV, scenarios, status date, driving path.
  - `90-events.js` clicks, typing, keys, dragging a bar, the preview badge.
- `schedule/schedule.css`: styles, built from the page's tokens.
- `public/schedule/pangyo.json`: the source plan (the Schedule app's `initial-schedule.json`, public by the owner's request of 2026-11-18).

## Hooks in the app (search for `sch` in original.html / shared-client.js)

`SCHED` (the live override records), `item()` and `adoptRow()` (stand-in items), `renderProject()` (sections, roadmap),
`renderCalendar()` / `rightList()`, `actionSecHtml()` and `renderMain()` (main page), `itemHtml()` (title number, props,
no trash button for a task), `saveItem()` (renaming a task from its panel), `openPanel()` (the non-item panels),
`render()` (`schMount`), and in shared-client.js `isFieldMeta` / `metaTarget` / `sharedRecords` / `applyRecord`,
`panelExists` and `cleanRoute` (`schDeferRoute`: an address naming a task opens after the plan has loaded).

## Second round (owner, 2026-11-19, after seeing the preview)

"The design differs in many places: take the attached screens apart, measure colours, sizes and proportions, and make it the same."

- The numbers in schedule/schedule.css and in SG / SN (schedule/ui/10-actions.js, 20-network.js) were measured on 4x to 8x renders of the design PDF (page 9 gantt and calendar, page 10 relation map). Do not round them or "tidy" them: outline 508 wide, header 40.75 (24.25 + 16.5), phase row 36.4 (30 when open), task row 33.25, bar 22 high with radius 4.5 in #f9f8f7, day 13.45 wide, text #5b5b5b 11.5 (outline) / #474747 12 (bars), summary bar 9.75 high #474747, relation lines 0.5 #afafaf and 0.75 #474747, today #1f8e00 / #e8f3e5; relation map cards 271 x 128.5, 89 apart, rows 33.5 apart, canvas #f9f8f7 with #eaeaea dots every 30 x 28.5. The design's 0.5 px hairlines (#848484) are written as 1 px #c1c1c1.
- Selecting (owner's words: "a click turns the action green and the lines to what is directly connected get stronger; a second click goes to the detail"). In the gantt and in the relation map the first click only selects (SCHU.sel); the second click on the selected task opens the panel (data-sch="pickrow"). Lists, the day list and tables still open on the first click.
- (Refined in the third round, see below.) Relation lines of the gantt follow the rule read from the design (schLinkPath): out of the earlier bar's lower edge 21.5 from its left end, down to the later task's row, round turn, into its left edge with an open arrow; if the later bar starts at or before that point the line hooks into its upper edge instead; a later task drawn above mirrors it. All relations of one task start at the same point; start points of different tasks that would coincide are set 5 apart. The relation kind (FS / SS / FF / SF) is not drawn differently; it is in the relation's menu.
- Relation map: columns by distance from the selected task (earlier to the left, later to the right), one trunk per earlier card 38 to its right, round turns, arrows at the later card's title line. Only relations between neighbouring columns are drawn; the rest is counted in the corner.
- The 프로젝트 도구 button is gone from the 액션 title (owner). The entry of the user menu that replaced it was removed with the my-page specification (DEL-02, 2026-11-19): nothing on the page opens the tools now; schToolsMenu(anchor, pid) and everything behind it are unchanged.
- (The meaning of the two numbers changed in the third round, see below.) Calendar badge: a speech bubble pointing at the day number; today's dark (#4f4f4f on #e6e6e6 hairline), every other day pale (#dfdfdf / #f4f4f4); today's also shows how many of its actions are new (green) and mention the member (red). A clicked day is not painted black any more; it gets a hairline frame.
- 30 % / 60 % / 90 % tags left of the gantt: the row after which that share of the whole schedule's weight (the weights of the progress rule) is done. This reading of the design was not confirmed by the owner in words; it was reported to them.

## Done in the second round

- Excel: export and import of .xlsx with the Schedule app's own code (schedule/core/files.ts, unchanged) and ExcelJS (MIT) in a bundle of its own, public/schedule-xlsx.js, fetched on demand (schXlsx). A workbook in the original 13-sheet form or an exported one can be imported. A plan from a file is matched to this project's tasks by id, or by WBS number when the ids differ (schRemapPlan), and becomes overrides of the bundled source plan; assignees, importance and addresses set here are kept. The gate / evidence sheets of an imported workbook are not taken over (the site keeps the bundled ones).
- Relations in the gantt: pull from the small circle at the start or end of a bar to another bar (end -> start FS, start -> start SS, end -> end FF, start -> end SF); click a line for its menu.
- "+" of the lower section adds a procurement package (overrides `p:<id>` with `_new`), a gate (`g:u:<id>`: title, the task it waits for, role, evidence, fallback) or an evidence record; 라이브러리 lists everything of the three tabs in the right panel (st-<project>-lib).
- Pictograms in front of 미팅 and 리서치 while the preview is on.

## Third round (owner, 2026-11-19, five points with pictures)

1. "Do not show all of today's actions; cut the list where the calendar ends." The list beside the calendar (`.rlist.sch`) gets its height from the calendar after every draw (schFitRight, called from afterNav through schAfterNav): its lower edge is the lower edge of `.cal .grid`. What does not fit is reached by scrolling inside the list; while there is more below, the edge is soft (class `cut`). The scroll position survives a redraw (SCH.rs), so a change from another member does not throw the list back to the top.
2. "Some relation lines of the graphs look awkward; look and redo them." Gantt (schLinkPath): still out of the earlier task's lower edge and, where there is room, round turn into the later task's left edge (room = 3 or more). Where there is none the line ends on the later task's upper edge: straight down wherever the two tasks stand over each other (the line may leave up to 7 beside the usual starting point for that; a milestone is left and entered on its slanted edge), otherwise one sideways step with round corners in the gap above the later task. There is no slanted piece any more and no hook right under the earlier task. A name stands inside its bar only when it fits or the bar is at least 110 long (the design shows cut names only in long bars); otherwise beside it, with a white edge so that a line passing behind stays readable. Relation map (schNetBuild): a line leaves the earlier card and reaches the later card at the same height, 24 below the top (SN.port, the design's title line), so cards of one row are joined by a straight line.
3. "Check and make the design one." One status design for the whole page, traced from the owner's sheet: 계획 (grey #939393, seven spokes), 확인 전 (amber #efad1b, !), 진행 (blue #1da3ed, open ring), 완료 (green #1acc00, check), 보류 (red #ea4949, pause; new), 조건부 미발동 (purple #b751ed, triangle). The colours are the sRGB values behind the sheet's Display-P3 screenshot. The marks are symbols `i-st-<kind>` whose numbers are the sheet's pixels; sizes are in em (sheet pixels / 91), so a mark is as tall as the word beside it; the word is 600. Everything goes through schMark / schStIcon: tasks, ordinary action items (the app's stIcon and the item panel's 상태 call schStIcon while the preview is on), and the states of gates, evidence records and supplier commitments, which are mapped onto the six marks in SCH_MARK_OF (확인 전 / 확인 필요 / 견적 수령 -> ask, 준비 중 / 미확약 -> plan, 검토 요청 / 확인 중 -> prog, 승인 / 반영 완료 / 확약 -> done, 보완·반려 / 보류 -> hold, 조건부 … -> cond). In the gantt outline the long word is shortened to 조건부 (its column is 56.7 wide; the whole word is the hint).
4. "Resting the pointer on a pale action count of the calendar opens such a window." The day window (schDayPopShow, `.sch-daypop`, a child of body scaled like #app): 505 wide, rows 48 apart, 44 above the first row and 53 below the last, title 17 / 600 starting 39 in, assignees (or the role in grey) after the title, D-day centred about 358 in, date 45.5 from the right; eight rows, then it scrolls. It opens 160 ms after the pointer comes to rest on the count of a day other than today, stays while the pointer is on it, closes 240 ms after the pointer leaves, on a click elsewhere, Esc, a scroll or a redraw; a row opens that action. Today's (dark) count has no window: the owner said "pale", and today's actions are the list beside the calendar. A click on a count still selects the day.
5. Notices. "Green on an action: the schedule of a new action item started today. Red: something changed on an action I am linked with, called in, or an assignee of. Order: red, green, then the nearest D-day."
   - green = the action's start is today (a task's forecast start, an action item's date) and it is not finished.
   - red = an action that concerns me differs from what I last saw. It concerns me when I am one of its assignees, when I am called in it (a comment by somebody else with @ and my first name, or a member mention of me in the body), or when it is linked with an action of mine (an action item whose task is mine; a task one of whose linked or referenced items is mine).
   - What I have seen is in my inbox record (meta:inbox:<사번>, a whole record as before): `seen` = {item id: short hash of the action's state}, `seenInit` = {project: 1}. The first time a member meets a project everything is taken as seen. An action that newly concerns me has no entry and is red. Opening it (the panel or the full page) is seeing it (schSeenOpen takes the mark away at once).
   - Whose change: schNoticeSettle is called before and after every merge of server data (sharedApply). A difference found while no server data came in between (SCH.tick unchanged) is this member's own doing and is taken as seen; a difference found right after a merge is somebody else's and is red. Do not compute "changed" anywhere else.
   - Nothing is compared while a scenario is being looked at.
   - Order (schDayRows, and the main table without a chosen order): red, green, not finished before finished, nearest deadline first (a late action is the nearest).
   - Today's list also carries the red actions that are not under way today, so a change on a task months away is not lost; today's count in the calendar is the length of that list, with the number of green and red ones beside it. The main page's action table carries them too.
   - The marks are `.sdot.r` / `.sdot.g` at the upper left corner of the title (the picture's place).

Readings of the owner's words that were reported to them and not yet confirmed: today's count has no window; what "linked" covers; red actions of other days joining today's list; "nearest D-day" meaning late ones first; which gate / evidence state gets which mark.

## Fourth round (owner, 2026-11-19, a list of about thirty points)

Project calendar
- A click on a day of a project's calendar does nothing any more (no selection, no frame; the list beside it is always today's). The hook is in the page's click handler and in renderCalendar (`sel` is today for a project while the preview is on). The main page's calendar still selects.
- The list's upper line is an element of its own (`.rline`), level with the calendar's line under the weekdays (schFitRight moves the list), and both lines of the list are the calendar's line: 1px #ededed, as wide as the text.

Lower section
- 승인게이트 is at most 596 high and scrolls. The line is black only where it leads into an approved gate and only as far as that gate's dot: each gate's `.ln` runs from its dot to the next one and is black when the next gate is approved (`to-ok`), `.ln0` is the piece above the first gate. Reaching a date paints nothing. The code (G1) is as large as the title and 700.
- The sentence above the procurement table was removed.

액션 일정 · 리스트 · 관계도
- One height for the three views: `--schh` (600) on `.sch-sec`; the gantt, the list (its header is sticky) and the relation map scroll inside it.
- Relation map: no + / − buttons; the fit pictogram stands at the upper left (a second press goes back to full size), Ctrl + wheel zooms; the dots are the background of `.sn-canvas`, so they scroll and scale with the drawing; the pointer on a card thickens the lines of that card (`g.hov`, the lines carry data-a / data-b).
- An importance worked out by the schedule is no longer paler. A status had no opacity; 계획 is the sheet's grey.
- Where nobody is assigned every view says 미지정 and nothing else (the role of the source plan is only in 일정 상세 of the panel).
- A column title of the list opens a menu: how to order by that column and what to keep (schColMenu; conditions in SCHU.cf, the assignee in SCHU.who, the phase in SCHU.phase; a green dot marks a title with a condition, 조건 지우기 clears them). The conditions apply to the list only.
- 일정 미연결 is a choice of the phase picker, after the last phase (SCHU.phase === 'none', list only). There is no separate group under the table any more: with 전체 단계 those actions follow the tasks in the same table. An action may also belong to a phase without a task (`phase` on the item): it is listed after that phase's tasks with the phase's number.
- D-day is 600 in the outline, the list, the main table and the panel (700 stays where the owner's pictures show it: the day list, the day window, the cards).
- A name of the list (and of the main table) starts where the column title starts; a milestone's mark hangs to its left.
- A relation is never stored by letting go any more. Pulling in the gantt, pulling a card of the relation map onto another, and every change from a relation's menu (kind, gap, in / out, delete) open schPropose (schedule/ui/35-propose.js): what is connected, the later task's forecast before and after, the operation date, a small chart of the tasks that move (dashed = before, green = after, the relation as a line) and their list; the kind can still be changed there; 확인 saves (schCommit, 되돌리기 as always), 취소 stores nothing. A relation that cannot be (a loop, a duplicate) shows the reason and cannot be confirmed. This is the one place where the owner asked for a confirming step; it does not bring back "save?" anywhere else.

Item panel (all types, only while the preview is on: html.sch-on, PREVIEW_ON in original.html)
- Menus of values that have a colour (status, importance, project) show their entries as they look in the page (menuPop entries may carry `html`).
- 사업명 is a plain tag without the pictogram; while editing a click on it lists the projects as tags and the x beside it takes the project off.
- While editing, what can be changed is paler and underlined; 저장 is a filled button, 수정 an outlined one.
- No assignee: 미지정.
- The trash is in the head of a task's panel too: it deletes the task after asking (the toast brings it back).
- The type is called 액션 instead of 액션아이템 everywhere (ACT in original.html; a browser without the preview still reads 액션아이템).

Task panel
- Nothing of a task can be changed before 수정. While editing a change still applies at once (the other views follow), tagged with the item's id (SCH.tag); 취소 takes back exactly those changes (schEditCancel), 저장 keeps them (schEditKeep from schAfterSave).
- Rows of 정보: 사업명, 예상 기한 (one row for the dates: it shows the forecast, what is typed is the managed date behind it; "선행 업무 반영" marks a forecast that differs), 실제 기한, 개발 단계 (the phase, changeable, also to a new phase made on the spot: records `ph:<code>` {label}; the task gets the next number of that phase), 마일스톤 (예 / 아니오), 참고 자료 (moved here; its picker starts with a search field) | 담당자, 상태, 중요도, URL. 진척률 is gone; 일정 상세 no longer has 추가지연, 잔여기간, 참조계획.
- The second tab is 연결된 액션 (its number as large as the word): only the chart of the tasks before and after, with more room above and below; no captions, no add buttons, no rows of linked actions.
- An ordinary action: 개발 단계 chooses a phase, then optionally a task of it; a new phase and a new task can be added from those menus.

Outside the preview
- The notes of a schedule task (items `wt-…`, `own`) are left out of the old page's lists (isLive): pressing 수정 on a task now creates that item, and a browser without the preview would otherwise list them as action items.

Readings that were reported to the owner: "names aligned with the title without a milestone" was done for the list and the main table (in the gantt outline the names already started at one place); "bar" for the gates was read as a scroll bar; the height "one screen shows" was set to 600.

## Fifth round (owner, 2026-11-19)

Main page (preview only)
- Partner list: the box before a name holds the site's logo (logoImg) over the first letter of the name; no pictogram.
- No "오늘" tag beside 금일 주요일정; no "n개 중 n개 표시" beside 프로젝트.
- A project can be deleted: the button stands at the right end of the row of 수정 (`.phead .pdel`), asks first and says that the project can be brought back. The project then leaves PROJECTS and waits whole in SETTINGS.projTrash (trashProject / restoreProject) for 30 days; it is listed in the trash of the settings (kind `project`) and purged with the other old trash. Its items, PHEAD entry and schedule record are not touched.
- Research has no project row in its panel.

액션 일정
- The percentage tags stand clear of the chart (they used to be cut by its edge).
- 운영개시 예상 · 운영개시 경로 · 상태일 stand in the upper left corner of the chart (`.sg-corner`), larger; the line below the chart with the counts is gone.
- The chart keeps its place over a redraw of the page (SCH.gs / SCH.ns hold the scroll position per view key): it used to jump back to today whenever the page was redrawn, e.g. after a change from another member, which looked like "moving while the pointer rests".
- The soft edge between table and chart is `.sg-left::after`, so it stays while the chart scrolls.
- Type of the outline 12.2 (was 11.5), D-day 500.
- Dashed is the reference plan (owner): a dashed line inside a bar = the task now runs longer than the reference plan, a dashed outline after a bar = it now ends earlier. The 참조계획 box (SCHU.refm, on by default) shows and hides these marks; the thin grey reference bars are gone.
- The horizontal scroll bar is a bar of its own above the chart (`.sg-topbar`, kept in step with the chart, which itself has overflow-x hidden; shift + wheel and sideways wheel still scroll). The edge between table and chart can be pulled (`.sg-split`, SCHU.gl, 340 to chart width - 280; double click = 508).
- Summary bars are rounded by 2 on all corners; a selected bar's frame is 0.75.
- The name of a task stands inside its bar, cut with … when short; only bars under 44 wide have it beside them (this takes back the third round's "beside when it does not fit").
- Filters show beside the section title as tags with an x (schChips / schLowChips, `data-sch="chip"`), the way the partner list shows its 구분; the list's 조건 지우기 button is gone.

승인게이트
- 76 between gates; the menus of gate / evidence / commitment states show the marks and colours (schStateMark).

## Sixth round (owner, 2026-11-20; frame, main page, project page)

All of it only while the preview is on (PREVIEW_ON / html.sch-on). New files: schedule/ui/65-shell.js (frame), 66-lists.js (lists).

Frame
- One logo: `.tb-logo` is always shown and the sidebar's own is hidden, so nothing travels when the sidebar folds. No grey behind
  `#sb-open` / `#sb-collapse`.
- Recent items are a tree (schRecentHtml): project › kind (미팅 / 액션 / 리서치, 자료실 › tab) › item, classes r0 / r1 / r2, a folded
  kind is r3; folded kinds are kept in localStorage `aidc-recoff`. Twelve entries instead of eight.
- The trash pictogram of a content panel is 24 in a box of 36 and is there on every panel, also while editing (itemHtml / shead).
- Notices (schNoticeDraw): `{id, date, at, title, body, text, by}`; `text` stays "title — body" for the page without the preview.
  The + shows while the bar is open and opens a form (title, text); a row opens its text; a notice by somebody else of the last
  14 days that this member has not opened carries a green mark (`nseen` in meta:inbox:<사번>); a click outside closes the bar.
- Footer (schFooter, called at the end of render): appended to the page's `.pw` after 120 of room; the last section's own bottom
  padding is set to 0 so the room is the same on the main page, a project page and 자료실.

Main page
- Action table: the project list's design (`.tbl.sch-list.sch-all`, columns 프로젝트 · WBS · 업무명 · 관리일정 · 중요도 · 상태 · 담당자 ·
  기한 · URL). Column titles open menus to order and filter (schMainColMenu; filters in S.mf, order in S.sort). Do not call a class
  `main`: `.main` is the page's main area.
- What is filtered shows as small grey tags (`.sch-chip`, darker under the pointer) in `.sch-chiprow`, between the title and the list:
  main actions, research, partner list (구분), and on a project page the action and the lower section (they used to stand beside
  라이브러리). `.sch-chipwrap` has no height; it is `display:flow-root` so that the margin below it does not collapse through it.
- Research: a row of pickers (schResBar: 프로젝트 on the main page, 기간, 작성자, 첨부, 정렬; state S.rf) and whole rows of cards
  (schResPer: two rows of as many columns as fit, so a folded sidebar leaves no gaps).
- Search boxes are the project page's grey box everywhere (searchBox).
- Partner rows: logo 18.6, the meeting tag 2 lower and it opens that meeting (it used to open the partner), a grey ground under
  links on hover.
- Project cards: 운영개시 예상 first (schCardOps: from the schedule, "미정" without one); type 12.5.
- The + beside 프로젝트 opens a window (schNewProject: 사업명, 약칭, 분류, 담당자, 부지).

Project page
- The list beside the calendar (schRightList): `.rlist.sch` is a frame with two fixed lines (`.rline`), `.rscroll` between them
  scrolls; the date stands above the upper line (`.rdate`); captions 주요일정 / 액션 (no "금일") are sticky, each with a pictogram in the
  same place (i-sch-cal is new), the count in a speech bubble. schFitRight sets the frame's height to the calendar's.
- The + of 외부설비 조달 · 승인게이트 · 근거 및 확약 stands above the open tab (schLowAddPlace); 라이브러리 stays.
- Meeting cards cut by the edge fade to white (`.meet .fade`).
- 사업개요: the three columns share the width a folded sidebar frees; a company that is in the partner list shows its small logo
  (schPartnerMark); in edit mode `@` in a company field lists the partners (schAtShow), Enter or a click takes one.
- The day window is drawn at 0.7 of its size.
- tests/schedule-6.cjs (49 checks).

## Seventh round (owner, 2026-11-20, second list of the day)

Preview only. New file: schedule/ui/68-feedback.js (what a change looks like, relation map handling).

Frame and main page
- Calendar pictograms take the project's colour (schCalPict; `--pc` on `.cal` for the counts of actions, pale on other days); research,
  which belongs to no project, is a light grey (#c6c6c6).
- The list beside the calendar has a soft upper edge once scrolled: a gradient below the caption that stands still (`.rcap.stuck`,
  set by schFitMark); the day window uses a mask (`cut-t`).
- Sidebar: only the open entry is dark; no counts beside the kinds of the recent tree. Breadcrumb: all but the last part at 50%.
- Footer: 240 above it, the line runs across the whole page, the logo is black, and a row of the company's places: 그룹웨어, 회사 홈페이지
  as words, YouTube / Instagram / Facebook as grey marks. Their addresses are `SETTINGS.links` (설정 › 워크스페이스 › 일반, owner /
  manager); one without an address is pale, says so, and leads an owner / manager to the settings. No address is built in: the
  company's real addresses could not be looked up from the build environment.
- Research: a picker for the tags written in front of titles ([REF], [ENERGY] …; schResTags, those used at least twice), no project
  picker; cards share the row (`minmax(210.3px,1fr)`), so the gap and the edges stay while the width follows the sidebar.
- Tags of filters: the word 1 lower; in the project's colour on a project page (`--pjc` on #page-project, set by schFooter) and for a
  project filter on the main page. The list tab and the main table have no pickers above them (their column titles do that).
- Taking the partner filter off no longer scrolls to the top. No "n개 중 n개 표시" beside 미팅.

Project page
- The + of the lower section is 40 above its tab. Gates that are not approved are at 50% except their state.
- Gantt: the horizontal scroll bar is below the chart again (`.sg-topbar` after the scroll box); the % tags are one SVG shape and are
  placed from the chart's own offset (they were off by the height of the bar that used to be above); the shade at the table's edge
  is black at 5% with multiply (white over dark bars made them lighter); the triangle of a phase row is no longer cut.
- A bar is moved by its middle and made longer or shorter by its ends (`.rz`; start: plannedStart and length, finish: plannedFinish).
  While pulled: a dashed outline where it stood (`.sg-ghost`), both dates above its ends (`.sg-dlab`), a tag with the days.
  SCH.drag holds back redraws of the page (sharedRedraw) for as long as something is pulled.
- After a change by pulling: schChangeCard, a card at the foot of the window (task, dates before → after, how many others moved,
  operation date, 되돌리기, the list of the others on demand). The bars that moved flash and keep their outline for 3.6 s; these marks
  are data (SCH.ghost) put back by every schGanttBuild, because the page is drawn again when the change has been saved.
- Pulling a relation: the circles stand 13 outside the bar's ends; the line is drawn by schLinkPath as soon as the pointer is on a
  bar; the half of the target under the pointer decides start / finish and is marked. The window (schPropose) shows the four kinds
  as small pictures (schRelGlyph) and the outcome in one line (`.pp-sum`).
- Relation map: pulling moves the view (cards too), the wheel changes the size around the pointer (schNetZoomAt), a relation is
  pulled from the circle at a card's right edge (`.sn-port`, schNetLink).
- Never use the class names `main`, `hd`, `ln` and the like bare inside new blocks: the page has global rules for them (the card
  was drawn wrongly twice because of `.main`).
- tests/schedule-7.cjs (35 checks; two fewer when there is an owner and the member cannot set the footer links).

## Eighth round (owner, 2026-11-20, third list of the day: about 45 points and two files)

Preview only unless said otherwise. Files: schedule/ui/32-fields.js (one panel for actions, the lines of a meeting), 52-holidays.js,
70-export.js (Word / PDF), 72-library.js (the wall), and additions to the others.

For everybody (data and plain bugs, not design):
- A download button only where a file is attached (`hasFiles` no longer counts the fixtures' `file` flag; meeting cards too).
- "n min before" beside a meeting is worked out from its date and time (meetPre), never stored words.
- The demo action items are gone: out of the fixtures, and once per existing database the untouched copies go to the trash
  (dropDemoActionsV1 behind META_FLAGS.demoActionsV1; one that was renamed, commented on or given a file stays).
- A project is listed once whatever the saved order says (orderedProjects); the sidebar search shows one line per page or item.
- A window that has nothing to hang on opens where the pointer last went down (LASTPT, anchorRect); askInput no longer follows
  the text selection.
- The share address carries everything that is open, a library included, plus `tab` / `view` / `sec` (shareHash, routeExtras).

Every project has the schedule sections:
- schHas(pid) is true for every project; one without a workbook starts from schEmptySource() (schLoad is immediate for it).
  The engine wants at least one task, so schCalc() hands out an empty result for an empty plan; `m.res.operationDate` may be ''.
- The outline of the gantt ends with a row that adds a phase (data-sch="newphase"); a phase a member made keeps the name the
  member gave it also once it has tasks (schModel reads `ph:<code>`).
- Research belongs to no project: every project page and every calendar shows all of it (freeResearch); its breadcrumb and its
  group in the recent tree carry no project.
- Projects are called by their full name everywhere (pname); the short name is neither shown nor asked for.

Panels:
- An ordinary action shows the block of a task (schActionProps): 정보 / 연결된 액션, the same rows and pickers. Its values are item
  fields (date, end, actualStart, actualFinish, phase, task, ms, refs, people, st + stx, pri, url). `st` stays 'prog' | 'done';
  `stx` names one of the other marks (schItemSt reads both). A new action made on the main page has no project.
- A meeting's three card lines are fields (일자 · 장소, 주요안건, 상대 참여자) with their pictograms; meetParts / meetWrite keep
  `checks` (what the cards read) and `time` / `place` / `agenda` / `extAtt` in step. Cards always show the three pictograms.
- The trail (S.trail): opening a panel from a link inside the open one adds that one; a step leads back. It stands between
  the type and the 수정 row (`.itrail`). A library is a step too.
- Export (`.iexp` beside ⋯): schExpModel(it) is written out as a .docx (schExpDocx: the parts of the file are put into a zip
  without compression by schZip, nothing is loaded) or as a page for the print window (schExpPrint; "PDF로 저장" there makes the
  PDF). The sheet follows the owner's sample: grey line top right, bold title, rule, orange numbered headings in a left column,
  grey-headed tables, logo and page numbers at the foot (public/export/sunjin-logo.png; in print through @page margin boxes).
  Never write a literal closing body tag in schedule/ui: the build puts the later scripts in front of the first one (it now
  refuses to build).

Schedule sections:
- Excel: a button at the right of the filters of 일정 · 리스트 · 관계도 · 외부설비 조달 · 승인게이트 · 근거 및 확약 (schXlBtn,
  schXlsxSection). One workbook with the sheet names of the original, filled from the page as it is now (what members changed
  and added included), opened on the section's sheet. AIDCScheduleXlsx.makeBook (schedule/xlsx.ts) writes it.
- Gantt: the points relations start from are a layer above the bars (`.sg-dots`); the shade at the table's edge is one strip over
  dates, rows and scroll bar (`.sg-shade`); the line being pulled follows schLinkPath towards the pointer; a relation can be
  taken hold of and pulled off (schLinkPull asks through schPropose); the ground can be pulled (schGanttPan).
- Relation map: lines have a hit area (click: menu, pull: take off); the card pressed before is marked (SCH.netPrev) and the
  pressed card stays where it was on the screen (SCH.netAnchor; the sheet grows as much as that needs).
- A change card stays until it is closed; the toast of a schedule change too (`keep`).

Frame and lists:
- Toasts with the preview stay at least 7 s, wait while the pointer rests on them, have an x and may carry a way there
  (`go`), e.g. 열기 after saving on the way out.
- Sidebar: the top block is sticky with a soft edge; name + arrow of a row are one link underlined as a whole (`.sb-lk`).
- Holidays: red dates and, since the owner's own change of 2026-11-23 (commit d7c453f, HOLIDAYS.md), their names beside
  them in the preview's calendars (schHolidayDate / schHolidayName; they were dates only before). schHolBuilt (fixed dates,
  the lunar ones of SCH_LUNAR, substitute days by rule, each with its name) plus what the Worker finds (/api/holidays through
  holiday-service.mjs: the official KASI service when the secret KASI_SERVICE_KEY is set, otherwise date.nager.at; kept for
  a day in table `holidays`; only the year is sent) plus SETTINGS.holidays (설정 › 워크스페이스 › 일반). The outside services
  cannot be reached from the build environment: the built-in part is covered by tests/schedule-8.cjs, the names and the
  Worker's reading by tests/holiday-labels.test.mjs (node --test, no server).
- Research: a period of one's own on a two-month calendar (schRangePick); no sort picker; a title never takes more than two
  lines below its tag.
- Project cards: pickers 분류 · 담당자 · 정렬 (schProjBar); a picture's height follows its shape between 150 and 부산's 296.2
  (`imgR`, measured at upload), without a picture 판교's 207.8.
- Library: a wall of cards made 36 at a time (schLibDraw / schLibMore, IntersectionObserver), pictures lazy.
- tests/schedule-8.cjs (three members; it makes a project from nothing and removes it again).

## Ninth round (owner, 2026-11-22, five points with pictures)

- Main action table: the project column is as wide as the longest project name needs (schPillW measures the tags, `--pjw`
  on the table; 106 to 230, beyond that the tag ends in …).
- Partner list: an address keeps to its column (…); the lines under address and class are straight (no rounded box).
- Sidebar: the agents' square stands further right; items under a kind are closer together and further left; a group has
  more room above it.
- A change made in a task's panel that moves the schedule (dates, actual dates, state, milestone, phase) shows the card of the
  gantt (schChangeCard through `editCard` in schFieldEdit) instead of a toast. The card stays while that project's task is open.
- Relation map: nobody assigned is an empty face (`.avatar.nil`), members show their own pictures.
- tests/schedule-8.cjs has these (77 checks now).

## Tenth round (owner, 2026-11-23, four points with pictures)

- Relation lines of the gantt join two tasks the way the relation map does: out of the END of the earlier task (its right
  edge, level with its middle) and into the START of the later one (its left edge); SS / FF / SF use the ends their kind
  names. The line keeps the chart's own rule (schLinkPath(a, b, type)): level and upright pieces, round turns (5 at most), an
  open arrowhead, a point where it starts. It leaves by a stub of 9, runs along one upright line and turns into the other
  task; when the other task's end lies behind that line it goes round along the gap between the rows. Tasks whose upright
  lines would fall on one another get stubs 4 longer each (`so` on the row). The old rule (from the lower edge, 21.5 from the
  left, `port`) is gone. The line pulled by hand and the small chart of the relation window draw the same thing.
- Partner list (preview): every row 42 high (more only when the classes need a second line), the row's line at its very
  bottom, every cell's content on one middle line (an underlined link is balanced by the same room above its text); the line
  under a class 3 higher; column titles, logo and chips start where the lines start.
- Main action table: the project tag's text sits in the middle of its box again (it had lost that when the tag became a
  block for the … in the ninth round).
- Project calendar: the notice beside today's count is a circle (11 x 11); "9+" gets smaller type (`.w`).
- An existing relation is changed the way a new one is made (schLinkPull, gantt and relation map): the line does not move
  (it stays, pale, class `pull`); the end that was taken hold of (the half of the line under the pointer) comes loose and a
  draft line from the task that stays follows the pointer, drawn by the rule of a new relation. On another task: the
  relation moves there (gantt: the bar's half says start or end, so the same task's other half changes the kind) -
  schPropose shows it first (연결 옮기기 / 관계 유형 변경); a move is stored as the old relation removed and a new one added.
  On empty ground away from where it was taken: the draft turns red (`cut`) and the window asks whether to remove it.
  The mousedown is cancelled (preventDefault): a text selection left on the page made the browser start its own drag and
  swallow the pointer's moves.
- Pulling the ground of the gantt writes the scroll position into SCH.gs at once (a redraw held back during the pull runs
  on letting go and used to put the chart back a few pixels, because the scroll event had not arrived yet).
- tests/schedule-8.cjs has these; tests/schedule-1.cjs checks the new starting point of a relation.

## Eleventh round (owner, 2026-11-23, a list of 23 points)

For everybody (faults):

- A draft is only its writer's. The old fixture flags (`table` / `card` / `cal`) keep a draft listed only when nobody wrote it
  (`legacyListed` needs `!authorId`); the Worker's `privateDraft` no longer looks at the flags. A recovered draft ("[복구 초안]")
  used to copy the flags of what it was recovered from and was sent to everybody; the copy drops them now.
- The global search of the sidebar also finds the tasks of the schedules (a task has an item only after somebody wrote in it).
- A project's scale is one value: the overview reads `scaleOf(h, i, p[SCALE_FB[i]])` like the card and writes both.
- Versions of something the server was never given (an archive row, a task nobody wrote in): `sharedVersions` answers [] on a
  404 and the window says there are none; another fault shows what the server said (`userMessage`).
- "Has a file" is what the body links to (`hasFiles` = `itemFiles(it).length`), and the library lists exactly those files
  (it used the server's list of uploads, which keeps a file that was taken out of its body).

With the preview on:

- Dates are written yyyy. mm. dd everywhere (`dateDot`; schD, fmtDateDot, fmtDateK, fmtStamp(Short), the editor's stamps through
  `ctx.dateText`). `dateShow(r)` is what a row shows: the stored `dateTxt` is in the old form and is used only without the preview.
  The gantt table is 540 wide by default (was 508) so that two full dates fit.
- Action lists: 시작일 and 완료일 are two columns without the arrow, "-" where there is no finish (a milestone, an action
  without an end). `fin` is a sort key of its own.
- Resting on "n일 지연" shows why (`[data-tip]`, 74-eleventh.js): what a member wrote as the reason (`why` on the task override or
  on the action item, a field of the panel while something is late) and what the schedule says (schLateWhy / schLateWhyItem).
- Pages: first / last ("<<", ">>") and the numbers ten at a time (pager of original.html, schPager).
- Search boxes show an X once something is typed (`qx()`).
- The member card (schUserCard): pressing an assignee (`[data-user]`) where the value is not being edited, or resting on it for
  a second. Name, title, role, team, e-mail, phone (`phone` is a new field of 마이페이지 › 프로필). The 사번 is not shown.
- Help: an "i" (`schInfo('dates' | 'status' | 'all')`) beside 예상 기한, 상태, the gantt's summary and the lists.
- Excel in the action section: "현재 시트 내보내기" (only what the search and the filters show: schXlsxSection(pid, tab,
  'view')) and "전체 내보내기" beside it (the owner's names; they were 현재 검색 결과 / 프로젝트 전체 내보내기 for a day).
- The project's delete pictogram is 35 (2.5 times); the closed notice bar's arrow points down; the main calendar's project tags
  wrap and never run into 미팅 · 리서치.
- Archive (76-archive.js; renderArchive hands over): search and the kinds of document at the top, 문서 목록 and 참고사이트 as
  two views. The table shows 중요도, a link pictogram beside a title that opens a site, and 드롭박스 URL (the item's `dbx`, or its
  address when that is a Dropbox one) as the last column; the detail has 드롭박스 URL as a field.
- Research: 구분 = `cats` on the item (chosen in the detail below URL, new ones can be typed) together with the [..] of the
  title; every one in use can be filtered by, several at once (`S.rf.tags`, schMultiPop). The 작성자 filter is 담당자 (people).
  Cards keep their text inside (clamped, equal height in a row).
- Library: previews of what a browser can show itself (PDF in an iframe, video, sound, the first lines of a text file); kinds
  by file format (이미지 · PDF · PPT · WORD · 한글 · 엑셀 · 기타). PowerPoint, Word, 한글 and Excel files cannot be shown
  without a converter and stay a sheet with the name of their format.
- Export: headings are read from the content (schExpHeads: a bold line, a line ending in a colon, a line with a heading mark, a
  short line above a list / table / long paragraph, [..]), never a sentence or a "name: value" line. One font: Pretendard for
  everything; the Word file carries a font table with one fallback (맑은 고딕) for a PC without Pretendard.
- Reference-site cards (owner's picture of 2026-11-23): five in a row, smaller (`.agrid.g5`: five equal columns of 267.6, cell
  138.8, name 18 / semi-bold, measured against the picture at its own scale); no line closes a full row; the + is the cell after
  the last card and, when it starts a row of its own, stands 46 below the cards.
- tests/schedule-9.cjs covers the round.

## Dark mode (owner, 2026-11-23)

- light | dark | system: a member's own setting (`prefs.theme` in meta:inbox:<사번>, so it follows them to every device) and
  this browser's copy of it (localStorage `aidc-theme`) for the time before the login has answered: a small script in the
  head (`<script data-early>`, the attribute keeps the build from taking it for the page's own code) sets `html.dark` before
  anything is painted. themeApply / themeSet / themeWant in original.html; only while the preview is on.
- Where it is turned on: a moon / sun in the top bar, between the 미리보기 badge and the member's profile (schThemeBtn,
  90-events.js; the owner asked for it exactly there, after first thinking of the profile menu) and 마이페이지 › 설정 › 기본 설정 › 테마.
- The dark look is not a second set of colours (the page has well over a thousand colours written out): `html.dark` draws
  the whole page through `invert(.93) hue-rotate(180deg)` - light becomes dark, hues stay - and what is a picture (img, video,
  iframe, canvas, .avatar.pic, .lb-tile) is filtered once more so that it looks as it is. A filter on the root element does
  not move fixed windows. Shadows become a hair line; the veils behind windows are written light so that they come out dark.
- A new element that shows a photo by a background picture has to be added to that list in schedule.css, or it will look
  like a negative in dark mode.
- Switching used to flip back and forth now and then: a whole state (/api/state: every 15 s, and after a socket message
  that came during a save) that was asked for before the switch arrived after it and was applied over it, and the next one
  put the setting right again. sharedRefresh now drops an answer when something was saved or arrived while it was on its way
  (`sharedSeq`) and asks again. A save also says which open page it comes from (`src` = `sharedPage`; the Worker hands it on
  with the broadcast, older pages send none) and a page skips its own save coming back over the socket: the answer to the
  request has brought it already, and applied late it could undo a second switch. When two windows of one member write the
  member's own record at once, the conflict keeps what each changed (prefs always).
- tests/schedule-9.cjs has the checks.

## Not done yet (say so when asked)

- Links between projects (portfolio): relations between tasks of different projects.
- Realtime co-editing of the schedule itself is field-level merging (last write wins inside one task); there is no lock on a task.
- Working calendars, resources, cost: out of the brief's first scope.
- Taking over the gate / evidence sheets of an imported workbook (see Excel above).
- A milestone has no circles to pull a relation from (it can be the target of one; its own relations are added in its panel).

## Twelfth round (owner, 2026-11-23)

Preview only. tests/schedule-10.cjs covers it.

- The list beside both calendars (schRightList): 주요일정 is meetings only (research is not listed there; it stays an entry of the
  calendar itself). Its caption carries the class `cap-ev`, not `ev`: `.rlist .ev` is an entry that opens something (hand, grey
  under the pointer), which made the caption look like something to press.
- No calendar selects days: the project calendar since the fourth round, the main calendar since this one. The list is always
  today's, `S.selDate` is not read while the preview is on, there is no "오늘로". "+N건" of a full day opens a small list of
  that day's meetings and research (schCalMore), each of which opens its panel.
- The reason of a delay is entered by 수정 and then a press on the "n일 지연" mark of 예상 기한 (schWhyMark wraps the mark while the
  panel is edited: `data-schp="f" data-k="why"` for a task, `data-pick="why"` for an ordinary action). The line 지연 사유 shows
  only once there is a reason; there is no empty line asking for one.
- Chips of items (chipOf): the pictogram takes the project's point colour (schCalPict; it was grey inside a coloured chip) and
  the title is always the whole title on one line, cut where the room ends, without dots (`text-overflow: clip`; the fixture
  field `short` is not used). The owner: "줄여쓰기는 쓰지마. 길어지면 차라리 잘리게". That is for chips of items (partner list
  and the like). The calendar's own entries end in "…" when they do not fit: they were cut the same way for a few hours and
  the owner wanted the dots back there. Titles in lists and tables keep their dots too.
- The line under a partner's 구분 is 1px (2 before). The archive ends with the partner list and nothing below it, so the footer
  stands 240 below as on the other pages (207 more before). The lines of the recent items that begin with a dot are 22 high (19).
- Later the same day: the count beside 액션 in a project's list is black and stands 1 lower in its bubble; research cards are
  as high as what they hold again (`.rgrid` is `align-items:start`: the eleventh round had stretched the cards of a row to the
  tallest, the owner wants the heights to show which card has a note or a file); the band around a line of the relation map
  that takes the pointer is `max(16, 11 / zoom)` wide (`--snz` on `.sn-zoom`; it was 12 times the zoom).
- The text of a calendar entry (`.cal .ev .lb`, top 1.67) and of a chip in the partner list's 미팅 column (`.mt .chip .t`, top 1)
  stands 1 lower than before; the pictogram beside it does not move.
- The lower section (외부설비 조달 · 승인게이트 · 근거 및 확약) has no 라이브러리 button any more (owner: not needed there).
- The archive has a fourth importance, `std` = "Standard", above 높음 (PRI_RANK -1), in violet #6d28d9 and bold: the owner wanted
  the colour that looks the most important without being red. priTxt and `.pri-std` are known to every page; the menu offers it
  for documents of the archive while the preview is on (archTabOf).
- For the gantt (found through a test that failed now and then): the chart and the scroll bar below it follow each other; a
  position one was just given by the other is not handed back (`_echo`). Handing it back a frame later, after the chart had
  been moved on, made the view jump back a step while it was pulled.

## Thirteenth round (owner, 2026-11-23): a change of dates is shown first

"액션일정에서 일자 바꾸면 어떻게 될지 연결 옮기기처럼 보여주고 적용하면 그때 가능하게 해. 상세에서 일정을 바꿔도 마찬가지야."

- schProposeDates(pid, o) in 35-propose.js is the sibling of schPropose: the same window (`.box.pp-dates`), for one task. It tries
  the change on a copy (validatedPlan + schCalc), says how the task itself moves, how many others move with it and what happens
  to the operation date, draws the small chart (before dashed, after solid) and lists every task that moves. 취소 changes
  nothing; 적용 saves through `o.commit` (schEditTask, so the toast carries 되돌리기 and Ctrl+Z works) and leaves the outlines of
  where the bars stood for a moment (schGhosts).
- It is opened by: a bar of the gantt moved by its middle or pulled by an end (schBarDrag: the bar is back where it stood until
  적용), and in a task's panel 시작일 / 완료일 of 예상 기한 and 실제 시작일 / 완료일 (schFieldEdit's `askDates`; the saved change is
  tagged with the edit as before, so 취소 of the edit takes it back).
- A change of state or of kind (마일스톤) is not a change of dates: it applies at once and shows the card (schChangeCard), as
  does moving a task to another phase. The card is no longer shown for dates.
- This replaces, for dates, the rule "a schedule change applies at once"; relations have been shown first since the fourth round.
- Tests: schedule-2 (window, 취소, 적용 from the gantt), schedule-7 (pulling an end), schedule-8 (the panel).

## My place in an item (owner, 2026-11-23: "노션처럼")

schedule/ui/78-mine.js, preview only. The red mark of an entry (hasMention -> mineRed) means: something in this item concerns
me and I have not seen it yet — a comment that calls me, a comment of somebody else on what is mine (I wrote it or am assigned),
my name in its text. These are exactly the unread notices of the inbox for that item (reminders apart), so the mark goes when the
item is opened from an entry or from the inbox (mineOpen marks them read). Before, the mark was only "a comment calls me" and
never went; the owner then asked for the two other cases, and a mark that never goes would have covered everything a member ever
wrote. Without the preview the old rule stands. Pressed, such an entry opens its panel where I am called first: the first unseen
comment that calls me, else my name in the text, else the first unseen comment on what is mine. A notice of the inbox opens at the comment it is about, or, for a notice about my name in a text, at that mention. The place is scrolled into view and lights up for
2.6 seconds (`.mine-hit`; kept as `SCH.mine` so that a redraw of the panel does not put it out). The page's handler of
`[data-open]` and the my page's `in-open` call mineOpen instead of openPanel. An entry without a red mark opens as before.
tests/schedule-10.cjs has both ways in.

## Small movements (owner, 2026-11-23, the fourteenth round)

"부담스럽지 않은 수준에서 UI 애니메이션". schedule/ui/80-motion.js and the block "small movements" at the end of schedule.css; preview
only. All short (0.12 – 0.26 s), no bounce, nothing while something is pulled. `html.mp-calm` (설정 › 화면 움직임 줄이기) and the system's
reduced-motion setting turn every one of them off (schCalm for the parts that wait in script).

- Why classes and not transitions: most of the page is drawn again as HTML, so there is nothing for a transition to run on. A
  movement is a class put on what was just drawn (`j-in`, `j-fade`, `j-tab`, `sg-j-in / -shift / -out`, `j-cal-n / -p`), set off by
  the press that caused the draw (one capturing click listener) and taken off again after 0.3 s. `translate` / `scale` are used
  instead of `transform`, so that what is already turned or scaled keeps its own transform.
- Gantt, a phase opens / closes (schFold, called by the `phase` handler): opening draws first, then the phase's rows and bars come
  in and everything below slides from where it stood (the distance is how far the next phase moved); closing lets the rows go
  first and draws 0.12 s later, so closing is that much slower than before. The arrow turns.
- After a change of dates is saved the bars slide from where they stood (schBarSlide, called by schGhostsDraw): it starts on the
  first draw that has the bars at their new places and goes on from where they were when the chart is drawn again meanwhile.
- Tabs (액션 views, the lower section, a panel's 정보 / 연결된 액션, the archive's views and kinds): the line under the chosen tab
  grows from the side of the tab that was left, what it shows fades in. For that the lines of `.sp-tabs` and `.ar-views` are
  drawn as a background (same place and thickness as the border they had).
- What appears: menus, the member card, the day window come down 5 px; a window that asks (relation, dates, delete) fades its
  veil in and grows from 97.5 %. Put on by an observer of the body's children; something drawn again within 0.09 s of going
  (a menu after a choice) does not move again.
- The calendar moves the way the month goes; the recent items of a kind and the notice list come in when opened; light <-> dark
  crosses over (`html.th-anim` for 0.34 s gives the page's filter and the turned-back pictures the same transition).
- Second set (the owner asked for it the same day): cards rise 2 under the pointer (project, research, reference site: styles
  only; the row of project cards got 3 of room above because its box cuts); the rows of a list fade in after another page, a
  filter tag taken away, or a choice in a menu opened from a column title / filter (schMotionList remembers which list; not
  while typing in a search box); a red or green mark that has just come pops once on every entry of its item, and the inbox's
  count pops when it grows. "Just come" is read from the data (dotsOf per item, at most three looks a second), never from the
  DOM, because entries are drawn again all the time; nothing pops on the first look or when a load of data arrives at once.
- tests/schedule-11.cjs.

## Excel upload (owner, 2026-11-23, the fifteenth round)

"수정 옆에 엑셀 업로드 버튼 … 정보 입력이랑 가이드용으로 줬던 그 엑셀파일을 기준으로 올리면 프로젝트 페이지에 자동으로 정보가 입력되게 …
각각 올릴 수도 있고 마스터파일 하나로 업로드할 수도 있게." schedule/ui/82-upload.js (the window, the merge), `readSheets` in
schedule/xlsx.ts (the reading, in the Excel bundle), the loading of an uploaded plan in schedule/ui/00-state.js. Preview only.

- The format is the owner's guide workbook ("판교 AIDC 개발 마스터스케줄", thirteen sheets; it is confidential and not in the
  repository). A file may hold all of its sheets or any of them. Which sheet fills what:
  단계별업무분장 -> 액션 일정 · 리스트 (tasks); 업무연결 -> 액션 관계도 (relations); 외부설비 조달대장 -> 외부설비 조달;
  승인게이트 -> 승인게이트; 보완·확약관리 · 전제와참고자료 · 책임경계 · NVIS일정검토 · 오프테이커 후보검토 · 원자료대조 -> 근거 및 확약;
  검토요약 (the row 기준일) -> the status date. 마스터스케줄 is read only when a file has no 단계별업무분장, and then only for
  names, dates, progress and assignees (its cells are formulas over the other sheet); 운영영향 분석 is a result and is not read.
- Reading (`AIDCScheduleXlsx.readSheets(file)`): unlike the Schedule app's importFile it does not want every sheet at fixed
  rows. A sheet is found by its name, its header row by its first cell within the first 15 rows, its columns by their titles; a
  package's cells are put back under the letters planFromSource reads. Whatever is wrong is a note of that sheet (a row, a
  missing column, the app's own export layout) and only that sheet is left out. Read against the real workbook the result is
  equal to the built-in plan of 판교 in every task, relation and record.
- Where it is kept: the merged source plan (schUpSlim: the SeedArchive without the cell copies of tasks) is one file on the
  server (`POST /api/file`, item `sched-src-<project>`, JSON as gzip, about 64 KB for the 233 tasks of 판교) and the project's
  record names it: `src: {id, name, at, by, parts, n}` in meta:sched:<project>. schReady compares the plan in memory with the
  name in the record (`schSrcWant` / `SCH.srcId`), so an upload by somebody else, or its undo, makes the page fetch the other
  plan (`schSrcFetch`, cleaned by `schSrcClean`; plans this page has had are kept in `SCH.arch`). A project without `src` has the
  built-in plan (판교) or an empty one, as before. The Worker only learned to remove these files when a deleted project is
  purged; MIN_CLIENT stays 4.
- Merging (schUpMerge): a section that was uploaded is replaced by the workbook's, the others stay. A task keeps its id by
  WBS (so its body, comments, files, linked actions stay), a new one gets `<project>:task:<WBS>`; a relation whose task is not
  there is left out and told; a column the sheet does not have keeps the value the plan had.
- What members changed in the app (schUpReconcile, a three-way merge per value): overrides sit on top of the source plan, so
  they stay; where the workbook changed the same value since the plan before, the workbook's value wins and the window says how
  many such values there are before 적용. A task / relation / package added in the app that the workbook does not have stays;
  what hung on something that is gone is dropped. So the same workbook twice changes nothing ("바뀌는 것이 없습니다").
- The window (after the owner's reference picture, in the page's black, white and grey): a centred title, one grey line, a
  large dashed rounded field with a folder (drop or press; several files); with files in it the field becomes a low strip, each
  file lists the sections found with their counts and its notes, and "프로젝트에 반영되는 내용" says per section how many are new /
  changed / gone, what was not uploaded, and what happens to the operation date. Nothing is written before 적용; the plan is
  worked out again on what is there at that moment. One undo step (toast, Ctrl+Z) takes the plan and the changed overrides back.
- Not done: a file in the app's own export layout (현재 시트 내보내기 / 전체 내보내기) cannot be uploaded: its tables have other
  columns. It is recognised and refused in plain words. Old stored plans are kept (an undo needs them); nothing removes them
  but the purge of a deleted project.
- tests/schedule-12.cjs (41 checks; the workbooks are made in the browser in the guide's shape).

## WBS and 개발 단계 are one thing; asking before leaving (owner, 2026-11-23, the sixteenth round)

Four requests of one afternoon. Preview only, except the fix of the address.

- **A phase can be renamed and removed** ("만든 거 수정도 할 수 있어야지"). schPhaseRename / schPhaseDelete / schPhaseEditItems in
  30-panel.js. The name of any phase is the record `ph:<code>` (schModel already read it); a phase of the workbook that was renamed
  can have its own name back (the record is removed). Removing is offered only while the phase holds no task. Where: the "⋮" of a
  phase row in the gantt (`data-sch="phmenu"`, shown with the +) and, for the phase that is chosen, the phase pickers of a panel.
  Actions that stood in a removed phase keep its code and read "일정 미연결"; therefore schNewPhase never takes a number an action
  still carries (and undo brings everything back).
- **An action with a phase is a WBS entry** ("WBS랑 개발단계가 같은 말인데 서로 잘 안 엮이니까", "다른 데에서 만들어도 액션 일정에 바로
  뜰 수 있게"). schActionToTask (30-panel.js), called from schAfterSave, which the 게시 handler now calls too: an ordinary action
  that has a phase, is published and is not hung under another task becomes a task of the plan: the next WBS number of its phase
  (schNextWbs), its dates, state, assignees, importance, address and reason go over, its references become `c:<task>`. So it
  stands in 액션 일정 · 리스트 · 관계도 like every task, can be moved and related. While it is written the phase row shows the number
  it will get (`.wbno.auto`); the second picker reads "업무 아래에 붙이기" (an action hung under a task stays that task's action;
  one without a phase stays 일정 미연결; a draft is not turned).
  - The item stays what it was: same id, so its body, comments, files and every link to it are untouched. It becomes the task's
    own item (`own` + `task`). The pair task <-> item used to be the id alone ("wt-<task id>"); it is now also read from the item:
    schItemId / schTaskIdOf go through schOwnIds (a map of the items that are `own` with an id of their own). Never build
    "wt-" + id by hand.
  - Undo takes the task away; schConvSettle (called by schStep) then makes the action an ordinary one again, and redo the task's
    item again (remembered for the session in SCH.conv). Deleting the task from its panel is the delete of a task, as before.
  - This replaces the fourth round's "an action may belong to a phase without a task" for what is published from now on; such
    actions made before stay as they are until they are saved again.
- **The list is grouped by phase** when it is in WBS order: one line (`.gr`) names the phase above its rows with how many it
  holds, "일정 미연결" for the rest: the outline of the gantt.
- **Leaving asks first** ("작성 중인 컨텐츠 창을 닫거나 다른 위치로 이동할 때, 저장 안 하고 닫을 거냐고 팝업"). This takes back, for the
  preview, the owner's rule of 2026-11-18. guardLeave hands over to guardLeaveAsk while PREVIEW_ON: a window (`#dlg.leave-dlg`)
  with 계속 작성 / 저장 안 함 / 저장 (초안으로 저장 for a new item). 저장 does what the silent leave did; 저장 안 함 drops a new
  item (`_dropped`, taken away by dropEmptyNew) and puts an existing one, a project overview or a card back; Esc or a press beside
  the window stays. Nothing changed: nothing is asked. Without the preview the leave still saves silently (tests/leave-1.cjs).
- **A menu's own button pressed again closes it** ("필터 … 또 눌렀을 때 접히게"): openPop remembers its anchor; the press that
  closes the menu (popOut) notes when it fell on the anchor, and the click that follows is swallowed in the capture phase of the
  window, before any handler can open the menu anew. Not for anchors one types into.
- From the audit of what cannot be changed or removed (the owner asked for the list): the title of a record a member added to
  근거 및 확약 (`u:title`), and "올린 엑셀 빼기" in the upload window (schUpTakeOut: `src` removed, one undo step). The rest of the
  list was reported, not built.
- For everybody: a task named in the address stays in the address while its schedule loads (routeWant in shared-client.js). The
  address used to lose it for that moment, and a reload in that moment lost it for good.
- Without the preview the item of a task is hidden (isLive); an action that became a task keeps its own id and stays listed there as
  the action it was (its fields are those of the moment it became a task).
- tests/schedule-13.cjs (51 checks); tests/schedule-4.cjs follows the new rule.

## The upload window with rows; what could not be changed (owner, 2026-11-23, the seventeenth round)

- **The upload window** (the owner's sketch): one large field for the master workbook and, below a line, six long rows that
  each take a file for one section: 액션 일정 (the gantt sheet 마스터스케줄, else the schedule columns of 단계별업무분장), 액션 리스트
  (단계별업무분장), 액션 관계도 (업무연결), 외부설비 조달, 승인게이트, 근거 및 확약 (its six sheets). `SCHUP.slots` holds one file per
  field; schUpView cuts what a row uses out of what was read (a file without the row's sheet is told so); what a row holds wins
  over the same section of the master file (said in grey). The row 액션 일정 alone brings dates into the tasks there are; beside
  a task list its dates go over that list's. readSheets takes `{tasks:'gantt'}` to prefer the gantt sheet.
  A cell that is merged into another one is read as empty: the guide's gantt sheet merges five rows per task, which read as the
  same WBS five times (found with the real workbook; ExcelJS hands the master's value to every cell of a merge).
- **A notice can be edited** by its writer or an admin: 수정 beside the × opens the form with what the notice says; saving keeps
  the same notice (`editedAt` / `editedBy`). 65-shell.js.
- **The image of a project card can be taken away**: with an image the button offers 이미지 교체 / 이미지 빼기 (undo in the toast).
- **A section of the 자료실 goes to the trash** instead of being deleted for good (for everybody): archSectionTrash marks it `gone`
  and sends its cards to the trash with it (`withSec`); a gone section is not drawn; restoring one of its cards brings it back;
  the Worker drops it once its cards have been purged. An empty section is still removed at once.
- **A category renamed everywhere at once**: a research 구분 from the list of 구분 (its picker in a note, the filter of the main
  page: "이름 바꾸기" on a row; schCatRename changes the notes' lists and the [..] of their titles, leaves out a note somebody else
  is editing) and a partner 구분 from the editor's list (✎; partnerCategoryRename). Both with 되돌리기.
- Still open from that audit: templates cannot be renamed, a link card cannot be moved to another section, a member's 사번 / name
  cannot be corrected by an admin and members cannot be removed, files taken out of a body stay on the server, recent items
  cannot be removed one by one.
- tests/schedule-14.cjs (23 checks); the window is in tests/schedule-12.cjs (43).

## One action panel, an x on every phase, the chart in the middle; the partner list stays (owner, 2026-11-24, the eighteenth round)

- **One panel for an action, wherever it is opened** (액션 일정 · 리스트 · 관계도): an ordinary action shows what a task shows.
  While it is edited the row 개발 단계 is `schStageEdit`: one picker ("단계 선택"), beside it the WBS number the action gets
  when it is saved (`.wbno.auto`) and an x that takes the phase off again. "일정 상세" opens 완료 기준 · 조건·확약 · 증빙
  for it too; they are fields of the item (`criteria`, `conditions`, `evidence`) and go into the task when the action
  becomes one (schActionToTask).
  "업무 아래에 붙이기" is gone: a new action cannot be hung under a task any more. One that hangs there from before shows that
  task (`a.wbno.up`, opens it) and can be taken off (`unlink`); it stays list-only as before.
- **An x on every phase**: the phase picker of an action and of a task is `schPhasePick` (menu `.pop.sch-phpick`): each row
  carries an x (`.phx[data-phx]`), the "⋮" of a phase row in the gantt has 단계 삭제 (`withDel`). schPhaseDelete asks first
  and says how many actions go with the phase: its tasks and their relations are removed with it (AIDCSchedule.removeTasks),
  ordinary actions that only named the phase stay as 일정 미연결. Everything is one undo step (`schUndoJoin` joins the
  steps made since a mark into one raw step). Not while a scenario is shown.
- **An action that was given a phase before the sixteenth round** (published, a phase, no task) gets its WBS number by
  itself: `schLegacyToTasks(pid)`, once per project and session, 0.7 s after the schedule section was drawn, only on the page
  of its writer (so two pages never turn the same action), all in one undo step with a toast. An action that was taken back
  on purpose (undo of the step) carries `wbsOff` and is not turned again by itself.
- **연결된 액션 stands in the middle**: schLinksHtml gives room only to the sides that hold something and centres what is
  drawn (with followers only, the task used to stand in the middle and its followers at the right edge); the chart is as
  wide as the panel allows (`--panelw` − 236, at most 898).
- **The partner list stays where it is** (for everybody; original.html `ptKeep`): choosing a 구분 pulled the title of the
  list to the top of the screen (an unconditional scrollIntoView), and because the list is the last thing on its page a
  shorter list let the page slide to another place. A 구분 chosen or taken off, a search and a page of the list now go
  through ptKeep: the scroll offset is kept, the list's box keeps as much room as the page lacks to stay there
  (`S.ptHold`, a min-height, worked out again with every such change, dropped on another page), and the screen moves only
  when the head of the list is above it. Never bring a scrollIntoView back there.
- tests: schedule-13 (57 checks: the picker's x, a phase with its task and one 되돌리기, the legacy action, the chart in the
  middle), schedule-2 (31), schedule-14 (30: the partner list with and without the preview).

## The number an action shows; the list beside the calendar; one gap for the research cards (owner, 2026-11-24, the nineteenth round)

- **A number can be chosen, the ones after it move up.** A task has two numbers now:
  - `wbs` is its **key** and never changes: the calculation (W8.6 is the operation start), the gates' and the procurement
    sheet's "연결 WBS", texts that name a task and the workbook (upload matches by it) all know a task by it.
  - `no` (optional, a field of the task like any other, stored in its `t:` override) is the number it **shows** within its
    phase when that differs from the key. `schNoOf(t)` reads it, `schNo(t)` writes it as 1-5, `schWk(t)` as W1.5 (the Excel
    sheets of the page). **Everything that shows a task's number goes through schNo**; `schWbs(t.wbs)` is only for a key
    that is no task (a phase code, a number that is not given yet). schWbsLinks shows the number the named task has now.
  - `schPutBefore(d, x, beforeId, pull)` puts a task before another one of its phase: it takes that one's number, that one
    and those after it move one up (as far as the numbers run on without a gap) and it gets an `order` between its
    neighbours (orders may be fractions), so gantt, list and relation map list it there. `pull`: it had a place in the phase
    already and what stood after it closes up first. No `beforeId`: the end of the phase.
  - A new action: the green number beside 개발 단계 is a button (`data-schp="wbs-at"`); its menu (`schNoPick`,
    `.pop.sch-nopick`) lists the actions of the phase with their numbers and "맨 뒤". The choice is `wbsAt` on the item (the
    id of the task it goes before; dropped when the phase changes) and is used when the action becomes a task
    (schActionToTask), in the same undo step.
  - A task that is there already: while its panel is edited its number is the same button (`wbs-move`); a move is tagged
    like every change of an edit, so 취소 takes it back.
  - A task moved to another phase gets the last shown number there (schMoveToPhase).
  - Known limits: two members who put something in between at the same moment can give two tasks the same number; a workbook
    uploaded later is matched by key, so its numbers show moved where something was put in between.
- **The list beside the calendar**: the date above it stands at the left end of the line (still yyyy. mm. dd, both pages);
  in a row the assignee is 3 px nearer to the title and the date is written `yy. mm. dd` on one line (`schD2`, used only
  there: the window of a day and everything else keep the whole date).
- **Research cards**: the gap between columns and between rows is 15 px both (it was 15.2 / 15.3, which fell on 15 or 16 px
  from card to card); schResPer counts with the same 15.
- tests: schedule-13 (66 checks: the picker of a place, the numbers after it, the gantt, one 되돌리기, a move and 취소),
  schedule-14 (33: the list's date and rows, the two gaps), schedule-7 (the gap is 15).

## The combined page is the page (owner, 2026-11-24)

- The owner opened the plain address on another computer, saw the old page and asked for the combined screens without the
  switch. Since then a browser gets the combined page unless it asked for the old one: `?v=1` stores `aidc-preview` = `0`
  (that browser keeps the old page), `?v=2` stores `1` again, no value means on. A browser that had turned the preview off
  through the old badge has no value and therefore gets the combined page too.
- The rule lives in three places that must agree: `schPreview()` (schedule/ui/00-state.js), `PREVIEW_ON` (original.html) and
  the guard against a dark flash in the head of original.html. Where localStorage cannot be read the page is the combined one.
- The orange "미리보기" badge (with "기존 화면으로 돌아가기" and "미리보기 주소 복사") is gone; the moon / sun stands before the
  profile.
- Tests: tests/h.cjs opens `?v=1` when a suite names no address, so the editor, leave and panel suites keep testing the page
  they were written for; the schedule suites pass `?v=2` as before. tests/schedule-2.cjs checks the rule itself (a fresh
  browser at the plain address, `?v=1` remembered, `?v=2` back) — 33 checks.

## Pulling an action to its place; the archive's column menus; dates of a pair (owner, 2026-11-24, the twentieth round)

- **The place menu is pulled** (`schNoPick` / `schNoDrag`, 30-panel.js): the action itself is a row of the menu (green, a
  grip at its left) at the place it has — a task that is being moved — or will get — a new action, by its title. Pulled with
  the pointer it follows it, the rows it passes slide out of its way (a CSS transition on their transform; nothing is
  redrawn while it is pulled) and every row shows the number it would get; let go, it settles and `pick(beforeId)` runs as
  for a press on a row (the menu closes). A pull of less than 4 px is a press and does nothing; the menu scrolls near its
  edges. "맨 뒤로 보내기" shows only when the action is not last. menuPop rows may carry a class of their own (`cls`).
  Off under html.mp-calm (no transition).
- **The archive** (76-archive.js): twice the room between 문서 목록 · 참고사이트 and what stands below them (`.ar-top`
  116). The document table's column titles are menus like those of the other tables (`data-arcol`; `SCH_ARCH.col` /
  `SCH_ARCH.sort`, this browser's own, not stored): 제목 (order), 담당자 (order, a member, 미지정), 기한 (order; 지난 기한 /
  이번 달 / 30일 안 / 기한 없음), 중요도 (order, a value), 최종수정일자 (order), 드롭박스 URL (있음 / 없음). What is chosen
  shows as tags above the table (`.ar-chips`, with "shown / all"), holds for every kind of document and for a search.
  A site card writes its description on one run (`oneLine`; the description keeps its line breaks, the panel shows them).
- **The finish of a pair of dates** (`schDto(a, b)`): its year is written only when it is another one than the start's —
  2026. 11. 03 → 11. 20, 2026. 12. 18 → 2027. 01. 08. Used by schRange (gantt table, relation map cards, the procurement
  sheet), the two date pairs of a panel (task and ordinary action, read and edit), the change card, the period picker and
  its tag. A date that stands alone (a column, a milestone) stays whole.
- The page is darkened by one filter (html.dark): never write a `html.dark` colour rule for a new part.
- tests: schedule-13 (70: the menu's own row, a pull with the mouse, a press, 취소), schedule-14 (39: the archive's menus,
  tags and room, a card on one run, the pair of dates).

## Meetings and projects as a table too (owner, 2026-11-24, the twenty-first round)

- schedule/ui/84-tables.js. The meetings of a project and the projects of the main page keep their cards and can be seen as a
  table in the design of the 외부설비 조달 table (`.tbl.sch-proc.sch-vtbl` + `vt-meet` / `vt-proj`: the grey head, rows 62
  high, ten to a page). At the right of the title stand the two views (`.sch-vt`, `data-vt="meet:table"` …) and a search box
  (`S.q.meeting` / `S.q.proj`); which view a member looks at is this browser's own (localStorage `aidc-view`).
- **Meetings**: pickers 기간 (예정된 미팅 / 지난 미팅 / 이번 달), 참석자, 정렬 (`S.mtf`, `data-mtpick`); `schMeetRows(pid)`
  is the one list both views draw (meetingCards takes it as its second argument). Columns: 날짜 · 시간 · 미팅명 · 장소 · 안건 ·
  참석자 · 외부 참석 · 회의록.
- **Projects**: the search is part of `schProjFilter` (name, status, owner, site, cost); the pickers of the section hold
  for both views. Columns: No. · 프로젝트 · 분류 · 운영개시 예상 · 담당자 · 부지 · 총사업비 · 공사 면적 · 총 수전용량 · IT 용량 ·
  서버. "엑셀로 내보내기" (`data-pjxl`, schProjXlsx) writes what the list holds now to one sheet, with a second sheet that
  says which search and conditions were on.
- While somebody types only the cards or the table are drawn again (`schMeetRedraw` / `schProjRedraw`), never the search
  box. The pages of these tables are their own (`data-vpg`, S.mtPage / S.pjPage): the page's handler of `data-pg` would take
  them for the member list.
- renderMain / renderProject choose between their own markup of the cards and `schProjTableSection()` /
  `schMeetTableSection(pid)`. The `?v=1` page has none of it.
- tests/schedule-15.cjs (19 checks).

## The page on a phone (owner, 2026-11-24, the twenty-second round)

- Until now a phone got the 1920 wide page shrunk to its screen (the viewport tag said `width=1920`). Now the early script in
  the head of original.html sets `html.mob` and turns the viewport tag to `width=device-width,initial-scale=1,minimum-scale=1`
  when the shorter side of the screen is under 700 px or the window is under 700 px wide — only on the combined page; the
  `?v=1` page and tablets keep the 1920 wide page. schedule/ui/86-mobile.js repeats the rule when the window changes size
  (schMobApply: the class, the tag, a redraw). `minimum-scale=1` matters: without it the phone widens its viewport to what
  is widest on the page.
- **Nothing is scaled** (fitLayout's phone branch): the page is as wide as the screen, `--L` is 16 px, `--d` is what is left
  of the 1338 wide column (about -980), so every rule of the form "1338 + d" fits by itself. A block that cannot be narrow
  sets a measure of its own in its own scope and is moved sideways: `html.mob .tbl{--d:-110px; overflow-x:auto}` with rows
  that are `max-content` wide. Custom properties that are worked out at `#app` (`--pw`) are not changed by that.
- schedule/mobile.css holds every rule (the build puts it last in the head, `#mob-style`): the top bar with the grey square
  that opens the sidebar as a drawer (the page's own `sb-off` state; a tap beside it or on an entry closes it), sections
  with their tools below the title, the calendar with seven days of one width (renderCalendar's COLW) and the list of the
  day below it (schFitRight does nothing there), rows of cards moved with the finger (no arrows, the carousel's offset is
  overridden), the overview of a project and the panel of an item one part below the other (the panel's parts are taken out
  of their absolute places: the order in the document is the order on the screen), the gantt with the names in 44 % of the
  width (SG.left), the archive, my page as a full screen with its menu as a strip, windows that fit.
- Fields are written at 16 px on a phone: a smaller field makes the phone zoom into the page when it is tapped.
- Not done: pulling bars and relations in the gantt and the relation map with a finger (they listen to the mouse; the
  place menu of an action, which uses pointer events, works), a layout of its own for tablets, the `?v=1` page.
- The page is still darkened by one filter in dark mode: no colour rules of its own were needed.
- tests/mobile-1.cjs (19 checks: a phone, a narrow window, a wide screen, `?v=1` on a phone). tests/h.cjs takes
  `viewport`, `isMobile` and `hasTouch` for a member.

## Column menus of the two new tables; cards and table start at one place (owner, 2026-11-24, the twenty-third round)

- The column titles of the meeting table and of the project table are menus (`data-vcol="meet:date"` …, schVColMenu in
  84-tables.js), like the other tables. Meetings: 날짜 (order, period), 미팅명 (order), 참석자, 외부 참석 (있음 / 없음), 회의록
  (있음 / 없음); they change the same conditions as the pickers beside the title (`S.mtf`), and what only the head can choose
  (`file`, `guest`) shows as a tag beside the pickers (`data-mtchip`). Projects: 프로젝트 and 운영개시 예상 (order), 분류, 담당자 —
  the section's own menus (schProjMenu), so the tags of the section show them.
- The table stands exactly where the row of cards stands: 1.1 in from the left of 미팅 (as wide as the row of cards) and
  120 below the top of 프로젝트. It stood 16.6 / 4 lower.
- The room between the title 미팅 and what stands below it was doubled the same day (19.3 -> 38.6): the cards and the table
  both start 76.7 below the top of the section (renderProject sets the row's `top` and the section's height 371.4 for the
  combined page; the `?v=1` page keeps 57.4 / 352.1), the soft edges and the arrows moved down with them.
- tests/schedule-15.cjs (25 checks).

## The place menu asks before it moves (owner, 2026-11-24)

- A row pressed or the own row pulled and let go in the place menu of an action (schNoPick) no longer takes the place at
  once: a window says from which number to which ("…1-6 자리에서 1-2 자리로 옮길까요?", for a new action "…1-17 대신 1-3 자리에
  넣을까요?") with 옮기기 / 취소. 취소 changes nothing; the same place as before asks nothing.
- tests/schedule-13.cjs (74 checks).

## The development review list (owner, 2026-11-24, twenty-fourth round)

The owner sent the company's "AIDC 프로젝트 개발검토 리스트" (a list of 18 projects on two pages, then one sheet per project) and
asked for the project overview and the project list of the main page to follow it. schedule/ui/88-report.js; tests/schedule-16.cjs.

- **추진 단계 took the place of 분류.** PSTATUS (original.html) is now 기초검토 · 사업구상 · 사업제안 · 사업계획 · 계통협의 · 인허가, in the
  order a project goes through them; it is still the project's `status`, for both pages. A status that is none of these (a
  project from before) is shown as it is, in grey. The demo projects of a new database carry stages; the old one-time routine
  that set the words of before does nothing any more, and a database from before gives its demo projects (pangyo, busan,
  incheon, sunlight) their stage and group once (meta:flags `stagesV1`).
- **The overview record (PHEAD[id], headOf) holds the sheet**: `sub` (부제), `grp` (AIDC / Small AIDC), `focus` (집중 추진),
  `first` / `asof` (최초자료일 / 기준일, plain text such as "2026.11.12 수신"), the cells of the list `lsite` `ldev` `larea` `lgfa` `lload`
  `memo`, `kpi` and `fin` (arrays of [value, what it is]) with `finNote`, the texts `main` (사업 개요), `infra`, `struct` (사업 구조
  및 수익 모델), `stat`, `risk`, `src` (a list is one line per item), `rows` (the table 사업 개요: [label, value]) and `plan` (추진 일정:
  [when, what, 완료 | 진행 | 예정 | 목표]). A project from before gets its `rows` from what its overview already said.
- **What other screens still read follows the sheet** (schRepMirror, on saving and on taking a file in): `loc` (map, search) from
  the row 위치, `zone` from 용도지역, `dev` from 사업주체, `cost` from the 사업성 지표 that is called 총사업비 / 총 투자비 / 총 CAPEX. The page as it
  was (?v=1) keeps its own overview and shows these.
- **The overview on the combined page** (schRepHead) stands in the page's flow (`.phead.rep`, as tall as what it says; folded it is
  196 px as before): the sub title under the name; one line with number, group, 집중 추진, stage, owner, the two dates; three
  columns — 요약 (운영개시 예상 and the cells of the list, read through schRepOf like the list itself, so a project from before the
  list shows what its overview held; edited, the stored value) · 핵심 지표 · 사업성 지표 (in the project's colour) · 위치 지도 / the four texts ·
  협력업체 / 사업 개요 표 · 추진 일정 · 주요 리스크 및 검토사항 — and 출처 below. Editing is the edit of before (수정 / 저장 / 취소, the lock, the
  question on leaving): every value is a `data-k` field, a cell of a list is `kpi:0:1`, `rows:3:0`, `plan:2:2`; "+ …" adds a row,
  the x empties a row and saving drops rows left empty (so no place has to be counted); the state of a step is the text of its
  cell, chosen from a menu.
- **The three marks**: wherever a value of the list is shown, "확인 필요" and "보완 필요" are orange and "자료 없음" is grey (schRepTxt:
  always through it, never by hand). While the overview is edited the text is plain.
- **Numbers are not stored.** A project's number is its place in the order of the list: the group (AIDC, Small AIDC, then the ones
  without), 최초자료일 oldest first (a month alone before its days), then the saved order (schRepSort; orderedProjects() uses it on
  the combined page). schRepNos() hands out 01, 02, …
- **The main page**: beside the title "기준일 … · 총 n건" (the day is META_FLAGS.repAsof, set by a data file). Cards: number and name,
  group · sub title, the stage on the picture, 집중 추진 in red, 운영개시 예상 as the first line when the schedule has a date, then 위치 ·
  사업주체 · 대지면적 · 연면적 · IT LOAD · 최초자료일. Table (schRepTable, all projects on one page, two lines a cell): NO. · 프로젝트 · 위치 · 사업주체 · 대지면적(m²) ·
  연면적(m²) · IT LOAD (수전용량) · 추진 단계 · 최초자료일 · 비고, grouped with counts, the pushed ones with a red number and a pale red row;
  with an order chosen the groups are not drawn. Pickers: 구분 · 추진 단계 · 위치 (시·도, the first word of the place) · 담당자 · 집중 추진 ·
  정렬 (S.pf: grp, st, region, owner, focus, sort); the search looks into name, sub title, place, 사업주체, IT LOAD, 비고, owner.
  The Excel file has the columns of the list plus group, sub title, 집중 추진, 기준일, owner, 운영개시 예상.
- **A data file of the list** ("자료 파일" beside 엑셀로 내보내기): a .json of kind `aidc-dev-report` with `asof`, optionally
  `others: "trash"`, and `projects` (id, name, match = names it had before, grp, focus, sub, stage, owner, first, asof, list {site,
  dev, area, gfa, load, memo}, kpi, fin, finNote, ov, infra, model, stat, rows, plan, risk, src; a list may be an array of
  lines). 가져오기 first shows a window with what will be made, what will be written over (by id, else by name) and which projects
  are not in the file (a box sends those to the trash; ticked when the file asks for it); nothing changes before 가져오기. Written
  over means: the overview is the file's and the name too; schedule, actions, meetings, owner and partners stay. 내보내기 writes
  the same kind of file. (At first the list's own data was kept out of the repository, which is public; the owner then decided
  to keep it in the code — see the twenty-sixth round below. The owner's PDF itself is still not committed.)
- A phone: the three columns stand below each other; the table is moved sideways (schedule/mobile.css).
- Not built (the owner's wish for later): reading the PDF itself. The data file is the form such an upload would be turned into.
- tests/schedule-16.cjs (38 checks at first, three members, one on the page as it was; 45 since the twenty-fifth round).

## One distance in the sections of the main page, a star on project cards (owner, 2026-11-24, twenty-fifth round)

- **Distances** ("타이틀과 컨텐츠, 필터 간의 거리가 다 다르잖아 … 기준은 액션으로"): on the main page the pickers of 프로젝트 · 액션 · 리서치
  stand 93 below the top of the section's title and the content (cards or table) 34 below the pickers; the tags of chosen
  conditions stand 56 below the title's top. 프로젝트 had 56 / 44 (its row of cards now starts at 147, the section is 777 tall),
  리서치 93 / 37.1. A phone keeps its own small distances (schedule/mobile.css). 미팅 of a project page was set by the owner
  earlier and is left as it is.
- **The star of a project card** (schRepCards, `[data-pstar]`): it is the page's own favourite — the same list as the star at the
  top right of a project page and the sidebar's 즐겨찾기 (S.favs, localStorage `aidc-favs`, this browser's own). Starred cards
  stand first, in the list's order among themselves, whatever order is chosen for the rest. The click is taken in the capture
  phase so the card does not open. The table (the list itself, with its numbers and groups) is not reordered and has no star.
  A browser that never chose favourites starts with 판교 starred (the list's old default), so its card stands first there.
- **Saving an overview reads `.phead [data-k]` only.** saveProjectHead used to read every data-k of the project page, and the
  schedule sections use that attribute too (tabs, pickers, the list's columns `plan`, `fin` …): junk went into the record, and
  with the lists of the review list the save stopped without a word while the list of actions was open. Records that carry
  such junk are harmless (headOf puts lists back, the rest is never read).
- tests/schedule-16.cjs (45 checks).

## The list in the code, the overview without 요약, one distance on the project page, a PDF of a project (owner, 2026-11-24, twenty-sixth round)

- **The list is in the code** (the owner, told that the repository is public: "코드에 넣어"). `devreport.mjs` is the data file of the
  review list as a module of the Worker (made from the owner's PDF; change it there when the list changes). It is not part of the
  page: `GET /api/devreport` hands it to a member who is logged in. The page puts it into a database once (applyDevReportV1 in
  shared-client.js, meta:flags `devReportV1`): schRepApply with the file — 판교 (`pangyo`) and 부산 (`busan`) are written over and
  keep their schedule, actions, meetings, owner and partners, the other 16 are made with fixed ids — and 인천 청라 and 햇빛, which are
  not in the list, go to the trash. Not on a local development database (127.0.0.1 / localhost): the suites count on the demo
  projects; tests/schedule-17.cjs calls the routine itself and therefore runs last. A later edition of the list is a new routine
  with a new flag (or the "자료 파일" of the main page), never a change of what `devReportV1` did.
- **The overview has no 요약** ("요약쪽은 메인페이지 … 그 내용이 같이 연동되기만 하면 돼 … 요약은 빼고 다른식으로 배치"). Read: the line with
  number, group, stage, owner, dates; 핵심 지표 and 사업성 지표 as two rows of tiles across the page (five in a row); below, two columns
  — the texts, 주요 리스크, 협력업체, 첨부 자료 / 사업 개요 표 (its first row is 운영개시 예상, computed), 추진 일정 — and 출처. The cells of the
  main page's list are not shown there: a cell left empty follows the sheet (schRepOf: the rows 위치 · 사업주체 · 대지면적 · 연면적 of the
  table, the first 핵심 지표 that speaks of IT / 수전), a cell that is filled in wins. They are filled in while the overview is edited
  (the block "메인 페이지 목록에 표시되는 값"; the placeholder shows what the list uses otherwise).
- **The map stands where the place is written**: inside the row 위치 of 사업 개요 표 (`.rmapbox`, the address the row mirrors into
  `loc`); no map for a place that is not known (자료 없음 / 확인 필요 / 보완 필요) or when the table has no such row.
- **One distance on the project page too** ("프로젝트페이지 안에 있는것도 다 … 통일"): 미팅 (cards and table), 액션 (일정 · 리스트 · 관계도), the
  lower section (외부설비 조달 · 승인게이트 · 근거 및 확약) and 리서치 keep the pickers 93 below the top of the title and the content 34 below
  the pickers. The gantt stood 24 and the relation map 26 below; 미팅 had its pickers in the row of the title and its cards at
  76.7 (the owner's earlier "2배") — its pickers are a row of their own now (`.sch-filters.meetf`), the views and the search stay
  beside the title, the cards start at 147 and the section is 441.7 tall.
- **A PDF of a project** ("프로젝트 만들때 pdf 첨부하는 칸"): the window that makes a project has a row 자료 PDF; the file is stored first
  (POST /api/file, 1.8 MB, item `proj-doc-<project>`) and the project is made with `docs: [{id, name, size}]`. The overview lists
  them under 첨부 자료 (PDF): the name opens the browser's PDF view in a new tab, 내려받기 saves it; while the overview is edited a
  file can be added or taken away. Reading the PDF into the sheet is not built.
- tests/schedule-16.cjs (51 checks), tests/schedule-17.cjs (12 checks, last of the run).

## Colours of projects, the calendar's tags on one line, a lighter list (owner, 2026-11-24, twenty-seventh round)

- **A project that is made gets a colour of its own** ("비슷한 컬러가 반복 … 다 다르게 … 조금 더 고채도, 판교랑 부산기장 컬러랑 비슷한 톤"):
  PROJ_TONES in original.html holds twenty saturated tones ([colour, tint for the card's picture]; classes `pj-n0` … `pj-n19` carry
  `--cc` / `--cbg` / `--csq` for pills and chips). nextProjTone() hands out one that no project has yet (when all are taken, the
  one used least); the window that makes a project, the data file and the old page's window all use it. The six pale tones
  `pj-c0` … `pj-c5` are no longer handed out; a database from before gives the projects that carry them a tone of their own once
  (meta:flags `projColorsV1`). 판교 (`pj-g`), 부산 (`pj-p`) and the other demo projects keep theirs.
- **The main calendar's project tags stand on one line** ("1줄만 나오고 접히게"): `.cal > .filters` is one line high; a button at its
  end (`[data-calpills]`) says how many tags are folded away ("+14"), opens them all ("접기") and folds them again (S.calPillsOpen,
  this page's own). schCalPillsFit runs after every draw (schAfterNav) and hides the button when all tags fit.
- **The title 프로젝트** carries the number of projects listed, in the title's own size, light grey, before the + ("프로젝트 17 +");
  the search and the pickers change it. "기준일 … · 총 n건" is no longer written there (META_FLAGS.repAsof is kept: the Excel file
  names it).
- **A card**: the star has no box — a white line (a soft shadow keeps it readable on a pale picture), yellow inside when it is on;
  no number before the name and no line "구분 · 부제" below it (the sub title is the name's tooltip).
- **The table**: a project being pushed has a small mark "집중" before its name; no red row, no red number, the name in the
  project's colour. The row keeps the class `focus`.
- **자료 없음 is a dash in the list** (cards and table: schRepListTxt); the overview keeps the words.
- tests/schedule-16.cjs (53 checks), tests/schedule-17.cjs (14 checks).

## The table in pages of ten, 비고 in the overview, the overview's lines (owner, 2026-11-24, twenty-eighth round)

- **The table of projects** (schRepTable): no note below it, no 비고 column, **ten rows a page** with the pager of the other tables
  (schVPager, S.pjPage; a search or a picker goes back to page 1). schRepSeq is the order it lists in (group by group unless an
  order was chosen). (It had a heading for every group; the thirtieth round took the headings out.) Columns of that round:
  `64px minmax(210px,1.5fr) 150px minmax(180px,1.3fr) 132px 132px minmax(200px,1.4fr) 124px 128px`.
- **비고** (`memo`) is the last row of 사업 개요 표 in the overview (shown when there is one, always while it is edited). It left the
  block "메인 페이지 목록에 표시되는 값". The Excel file and the data file still carry it; the search still looks into it.
- **No sub line under a project's name.** `sub` stays in the record (tooltip of the name in the table, search, Excel, data file)
  but is neither shown nor edited on the project page.
- **Figures** of 핵심 지표 / 사업성 지표: 19.8 px (a tenth smaller), weight 600 (one step lighter).
- **Lines of a block of the overview** (the owner's picture): one line above the block's title; no line under the title, no lines
  between the rows of a table. (Its colour and the line closing a block were changed in the twenty-ninth round, below.)
- **확인 필요 / 보완 필요** are written in the colour of the project they stand in ("프로젝트 포인트컬러로"): the overview, a row of the table
  and a card hand it down as `--pc` (schRepPc); without one the marks stay orange. 자료 없음 stays grey.
- tests/schedule-15.cjs, schedule-16.cjs (54 checks) and schedule-17.cjs (15 checks) were changed to follow; **they were not run**
  (owner, the same day: "회귀검사 내가 하라고할때만 해" — the change itself was looked at in a browser).

## The overview without notes and sources, one pale line a block (owner, 2026-11-24, twenty-ninth round)

- **No note under 사업성 지표 and no 출처 line** ("* 사업계획서 v11 … 가정", "출처 …" — "이런거 삭제"): `finNote` and `src` are neither shown
  nor edited on the project page. Both stay in the record, in `devreport.mjs` and in the data file (taken in and written out).
- **A block of the overview has one line only**: above its title, 1 px `#e3e3e3` — the thin pale grey the overview's lines had
  before ("원래 있던 그레이 라인"). The line that closed a block is gone; the next block's line separates them (36 px below a block).
- **The buttons that add a row while the overview is edited** (+ 지표, + 행, + 일정, + 협력업체, + PDF 첨부) are all `.radd`: 28 px high,
  13 px of room left and right, weight 500 (was 400), 12.5 px.
- tests/schedule-16.cjs and schedule-17.cjs follow; **not run** (regression runs only when the owner asks).

## AIDC / Small AIDC as a badge (owner, 2026-11-24, thirtieth round)

- schRepGrpTag(grp) draws the group of a project as a small badge (`.gtag`), **both groups in one light grey** (`#f1f1f0`, text
  `#6f6f6f`); a project without a group has none. It stands **between the number and the name** ("넘버랑 프로젝트 사이에"): after the
  number in a row of the table (inside the NO. cell) and in the first line of the overview ("No. 13", then the badge), and before
  the name on a card, which has no number. (A first version put it before the number and gave the two groups different tones; the
  owner corrected both.)
- **The table has no headings of groups** ("AIDC 프로젝트 9건, Small AIDC 9건 이건 빼고"). The order is still group by group
  (schRepSeq) unless an order was chosen; the badge says which group a row is of.
- The table's columns: `122px minmax(170px,1.5fr) minmax(108px,.8fr) minmax(140px,1.3fr) minmax(96px,.7fr) minmax(96px,.7fr)
  minmax(150px,1.4fr) minmax(96px,.62fr) minmax(98px,.62fr)`. Their smallest widths add up to 1076, so the table also fits the
  narrowest page (1138 wide, `--d` -200). The columns of the twenty-eighth round needed 1320 and stuck out on a window narrower
  than 1900; do not give this table fixed widths that add up to more than 1138 again.
- tests/schedule-15, 16, 17 follow; **not run**.

## A card: name, group, 집중 추진; a white star (owner, 2026-11-24, thirty-first round)

- **A project card's title line**: the name (`.pnm`, cut when it is long), then the badge of the group, then **집중 추진** as a badge
  (`.gtag.gfo`) in the colours of the table's mark (`#fdecee`, text `#d9202e`). The red pill on the picture is gone. In the table
  the mark "집중" already follows the badge of the group (the badge ends the NO. cell, the mark starts the name).
- **A star that is not on is white inside and out** ("활성화 안된 곳은 하얀색으로 별을 채워줘"); on, it is yellow inside with the white
  line. An old rule that drew the line of a star that is not on in grey was still there after the twenty-seventh round and is
  removed. Two soft shadows keep the white star readable on a pale picture.
- tests/schedule-16.cjs follows; **not run**.

## The fold button of the calendar's project tags (owner, 2026-11-24, thirty-second round)

- The button "+14" / "접기" (`[data-calpills]`, `.fmore`) has **no background** and stands **right after the last tag that shows**
  (10 px, SCH_CALPILL_GAP): the last tag of the first line while the row is folded, the very last tag while it is open.
  schCalPillsFit places it (`left` / `top` from that tag) after every draw; the row keeps 64 px free at its right end so the
  button always has room.
- tests/schedule-17.cjs follows; **not run**.

## Uploads and exports, each in two places (owner, 2026-11-24, thirty-third round)

The owner's plan: make uploading and exporting definite first, by rules; a language model behind them is a later decision
("api 연결은 할지 말지 모르고 … 안 되더라도 기능구현만 먼저"). Nothing here calls a service.

**Uploads**

1. **The window that makes a project** (schNewProject, 66-lists.js): a field for a document — a PDF or an Excel file — above the
   inputs 사업명 · 구분 · 추진 단계 · 담당자 (부지 and the PDF that was only attached are gone). The button is on when there is a
   name, or a document that could be read. One project in the document: its name, group and stage are put into the fields and
   the project is made with the document's overview. Several: "n건 만들기" opens the window that lists what will be made or
   written over (schRepAsk). A project of that name exists: the same window asks first. A `.json` data file is taken too and
   always goes through that window (with the projects it does not name).
2. **A project page**: "개요 업로드" beside the name (schDocOpen) fills the overview from a document — what the document has
   is changed, what it does not say stays, the project keeps its name; one 되돌리기. The schedule's files are let go in their
   sections: **액션** has one 업로드 button (schUpOpen(pid,'act'): one schedule workbook fills 액션 일정 · 리스트 · 관계도
   together, with the status date) and **외부설비 조달** has one (schUpOpen(pid,'ext'): a row each for 외부설비 조달 · 승인게이트 ·
   근거 및 확약). Both are for the first time and for updates. The old window with a master field and six rows is gone.

**Reading a document** (89-docread.js) goes by what the document says, not by where things stand ("디자인 달라져도 내용이 같으면
감지"):
- A PDF is read with pdf.js (Apache-2.0; the build copies `pdf.min.mjs`, `pdf.worker.min.mjs` and the Korean character maps to
  `public/pdf/`, fetched on demand): every piece of text with its place and size. A page with the list's head (NO. · 프로젝트 ·
  위치 · 사업주체 …) is a table: a row is where a number stands under "NO.", a cell is what lies nearest to that row in the
  column, and a column begins where its leftmost cell begins. A page with at least three of the sheet's titles (핵심 지표,
  사업성 지표, 사업 개요, 입지 및 전력 인프라, 사업 구조 및 수익 모델, 추진 현황 및 주요 특성, 주요 리스크 및 검토사항, 추진 일정,
  출처) is a project's sheet: the titles' places make the columns, each title takes what stands below it in its column; a figure
  is a line in larger type with its caption below; "사업 개요" with 구분 / 내용 is the table, without it the text. The largest
  words at the top are the name. The owner's PDF (18 projects, 20 pages) is read whole: 398 of 414 fields equal the data that
  was typed in by hand in the twenty-sixth round, and the other 16 are that data's own slips.
- A few signs come out of that PDF as other characters (its font has no proper table): SCH_DOC_FIX puts them back.
- An .xlsx is read as cells (readCells in schedule/xlsx.ts): a sheet with the list's head is the list; a sheet written downwards
  ("label | value", then the sheet's titles with their lines below) is a project. This is exactly what the main page's export
  writes, so that file goes back in unchanged.
- The guide workbook of the schedule (readSheets): a sheet is found by its name, and when no sheet has that name by the titles of
  its head (SIGN); the head may stand lower and further right (the column of its first title is the key column). The window
  says which sheet it took.
- **When a language model would be needed** (not built, no key, no cost): a scanned PDF (pictures of pages — the reader says so
  and refuses), a text without these titles, "work out the stage / write the summary". schDocToReport is the one place such a
  reader would stand; it would be a call from the Worker with the key as a secret, and the document would leave the workspace
  for that service, which needs the owner's approval.

**Exports** (92-export.js; a content panel's own "내보내기" is unchanged, every other export button is gone — the sections'
Excel buttons, the project table's Excel, the data file menu):

1. **The main page**: one 내보내기 → a window: which projects (what is listed now / all / 집중 추진만), what to put in (the list,
   one sheet per project), the file. PDF and Word are the company's report sheet (the document model of 70-export.js; a section
   with `brk` starts a new page, so every project has its own); 엑셀 is the list plus one sheet per project.
2. **A project page**, beside the name: 내보내기 → a window: 요약형 / 풀버전, the parts (진행 현황 요약, 사업 개요, 액션 일정,
   외부설비 조달, 승인게이트, 근거 및 확약, 미팅, 협력업체 — a part without content cannot be ticked), how far the actions go,
   the file. The report is made of the project as it stands: stage, progress (the weighted rule), what is late and by how many
   days, the next milestone, the operation date, counts of gates and packages; then the parts. Its sentences are rules over
   the data. 엑셀 writes the schedule's whole workbook (schXlsxSection).

Pictograms: `i-sch-fup` (a file with an arrow up) on every upload button, `i-sch-fdn` (a file with an arrow down) on every
export button.

Small corrections of the overview: 집중 추진 in the first line has the colours of the mark in the table and on a card; no line
above 핵심 지표 and 사업성 지표; the figures stand a little closer (columns of at most 240 px, 22 px apart).

tests: schedule-12 (the two upload windows, sheets found by their heads), schedule-8 / 9 / 13 / 15 (the buttons), schedule-16
(a document makes a project, 개요 업로드, the report, the workbook out and back).

## The overview's two columns, the buttons at the dates, the lists (owner, 2026-11-25, thirty-fourth round)

- **A project's title** carries the name and one thing more: the pictogram alone that hands out the report (`.pexp`, the content
  panel's own `i-sch-exp`, "프로젝트 상세에 있는 것처럼 픽토그램만"). 수정 and 개요 업로드 left the title.
- **The overview's first line** (`.rmeta`): at the left what the project is (`.rml`: number, group, 집중 추진, stage, owner); at the
  right (`.rmr`) 수정 and 개요 업로드 — 저장 and 취소 while it is edited — and below them 최초자료일 and 기준일, a line each (`.rdt`).
  The right part is placed absolutely and hangs beside the title 핵심 지표 (the figures begin below it), so the figures stand
  where they stood; while the overview is edited the line is as tall as that part. With the overview folded the two buttons are
  folded with it (the pictogram stays): unfold to edit.
- **Two columns, the other way round**: left 사업 개요 and 추진 일정, right 입지 및 전력 인프라 · 사업 구조 및 수익 모델 · 추진 현황 및
  주요 특성 · 주요 리스크 및 검토사항 · 협력업체 · 첨부 자료. 사업 개요 is one block: its text (`.rmain`, left out when there is
  none) above its table; the block is no longer called "사업 개요 표". The workbook the main page writes still has the two
  titles 사업 개요 / 사업 개요 표 (it is a file that is read back, the reader tells the text from the table by them).
- The figures of 핵심 지표 / 사업성 지표 are weight 500 (19.8 px as before).
- **The list of actions** has no line that names a phase above its rows ("1) 사업정의·RFP 16"): the WBS number says it and the
  menu of the column WBS narrows the list to one phase.
- **기한 and URL** in the two action tables: 기한 is 112 wide (was 82), the last column gives the room. Seen on the way in a 1536
  wide window: the whole missing width (`--d` down to -200) came out of 업무명 — 48 px were left on the main page. A narrow window
  now takes 55 % of it from 업무명 and 45 % from 담당자; from `--d` 0 upwards nothing changed.
- **A number beside a title** is written one way: the title's weight, light grey (#c9c9c9), 1 px larger than the words beside it —
  the number of projects (`.rep-n`) and now the two of the library's views (문서 목록 · 참고사이트).
- The buttons that turn a project's meeting cards stand 20 higher (they were below the middle of the cards).

tests: schedule-13 (no phase lines), schedule-16 (the first line, the title, the block 사업 개요, the weight), schedule-12 (where 개요
업로드 stands) were brought in step and not run — the owner asked for no regression run this round; the changes were looked at
in a browser (1920, 1536, a phone).

## The export window as a configurator, files on blocks (owner, 2026-11-25, thirty-fifth round)

- **The pictogram beside a project's name** is half as large again (36 px in a 48 px button; 29 / 38 on a phone).
- **The window that hands out files** (schExpWin, 92-export.js) — "넣을 내용을 먼저 고르게 하고 그걸 각각 요약으로 할 건지 풀버전으로 할 건지
  … 옵션 많은 제품 견적 고르는 ui들을 참고해서". It is put together like the page on which a product with many options is
  configured:
  - left, the options: every part is a row with a tick; a ticked row shows its own choice 요약 / 풀버전 (`[data-xwf]`) and a line
    that says what that form gives ("지연 7건 · 60일 안 24건 · 전체 업무 233건 목록"); a part without content is dashed and cannot
    be ticked; 전체 선택 / 모두 요약 / 모두 풀버전 above the rows;
  - right, like the sheet of an estimate: a line per part with its form and how many lines it comes to, the sum below
    ("항목 7개 · 표 13개 · 336줄" — counted from the document that would be made: schXMeasure), then the file (PDF / Word / 엑셀 as
    cards) and the button.
  The single choice of a form and the separate "액션 범위" are gone. The main page's window has the same build: 범위 as cards,
  the two parts (프로젝트별 요약 can be the full sheet: `parts.sheets === 'full'`), the file.
- **A form per part** (schXProjDoc: `opt.forms = {part: 'sum' | 'full'}`; `opt.form` is the form of a part that names none, so the
  old calls still work). What the two forms hold: 진행 현황 — the sentences and the main rows / every row (구분, 담당자, 승인게이트,
  외부설비, 일정 기준일); 사업 개요 — figures, text, table, 추진 일정 / the four texts too; 액션 일정 — phases, the first 8 late and
  10 near ones / all of them and the list of every task; 외부설비 조달 — the first 8 with 설치완료 and 확약 / all with PO and
  supplier; 승인게이트 — the count and up to 8 that are not approved / all with their task; 근거 및 확약 — counts / the lists;
  미팅 — the latest 5 / all; 협력업체 — the names / a table with 구분, 홈페이지, 설명. A report of mixed forms is titled "맞춤 구성"
  and its file "(맞춤)".
- **Files on the blocks of the overview** — "사업개요 수정 누르면 각 단락에 파일 업로드 가능하게 … 파일업로드 가능하다는 표시도". Every
  titled block (SCH_REP_FBLOCKS: 핵심 지표, 사업성 지표, 사업 개요, 추진 일정, the four texts, 협력업체) can carry files: the record
  keeps `att = {<block>: [{id, name, size}]}`; they are stored like the project's PDFs (item `proj-doc-<project>`, 1.8 MB each,
  any kind; no change of the Worker). While the overview is edited each block ends in a dashed row "파일 첨부 — 눌러서 고르거나
  이 단락에 끌어다 놓기" (`.rfdrop`): pressed it asks for files (several at once), and files let go anywhere on the block are
  taken (the block turns green while they are over it; let go elsewhere on the edited overview they are refused with a word, so
  the browser does not open them in place of the page). Read, a block lists its files below what it says — a PDF or a picture
  opens in a new tab, anything else comes down. As with everything in the edited overview, 취소 takes an upload back and 저장
  keeps it. 첨부 자료 (PDF), the project's own list, is unchanged.
- **구분 in a partner's panel** has the list's line: 1 px, right under the word (read and while edited — the edit's line is
  written into the element by partnerCategoryEditor). Seen beside it and put right: the homepage read "ves…" there, because
  the link was cut to its own box less 34 px.

tests: schedule-8 / 9 / 15 / 16 choose the file through its card; schedule-16 checks the window's rows, a part's own form and
the report of mixed forms, and a file put to a block. Brought in step and not run (the owner asks for a regression run when
one is wanted); looked at in a browser at 1920, 1536 and a phone.

## Titles that can be edited, one "+", the smaller file row (owner, 2026-11-25, thirty-sixth round)

- **The pictogram beside a project's name** is down to the size of the trash at the right of the line: the button is the trash's
  46, the pictogram 34 — what is drawn of it is then as tall as what is drawn of the trash (24.6 / 24.5) — and it has a symbol of
  its own, `i-sch-exp2`, in the trash's weight (the content panel keeps `i-sch-exp`). On a phone 24 in 34, the trash's size
  there.
- **The fold of the overview** is called "프로젝트 상세" (it read 사업개요; the `?v=1` page keeps its own word).
- **The titles of the sheet's blocks** — 핵심 지표, 사업성 지표, 사업 개요, 추진 일정, the four texts, 협력업체 (REP_TTL) — can be
  changed while the overview is edited ("소제목들 텍스트도 수정가능하게"). A changed title is the project's own: the record keeps
  `ttl = {<block>: title}`, only what differs from the usual title; an emptied title is the usual one again. schRepTtl(h, k)
  is the title to write — the page and the PDF / Word report use it; the workbook (and the reading of a document) keep the
  usual titles, because a file is read back by them. saveProjectHead (original.html) takes the fields `data-k="ttl:<block>"`.
  The titles of the page's own blocks (메인 페이지 목록에 표시되는 값, 첨부 자료 (PDF)) are not editable.
- **No files on the two rows of figures** (핵심 지표, 사업성 지표): SCH_REP_FBLOCKS is the seven blocks below them. A file that
  was put to one of the two before is still listed and can be taken off.
- **Every button that adds a row is a "+" alone** (`.radd`, 34 x 28, the cross 15 px; REP_PLUS): figures, rows of the table,
  steps, partners, PDFs. What it adds is said by where it stands and by its title ("지표 추가" …).
- **The row that takes files** reads "파일 첨부" and is as wide as that; the longer words are its title. Files let go on the
  block are taken as before.
- **The map inside the row 위치** is half as wide as the row's value (on a phone it keeps the whole width: half of it is too
  small to read).

tests: schedule-16 was brought in step (the "+", the titles, the file rows, the fold's name) and not run; looked at in a
browser at 1920, 1536 and a phone.

## The export window: fewer words, a fixed right side, several files, slides (owner, 2026-11-25, thirty-seventh round)

- **Fewer words**: no line under the title, none beside 넣을 내용, no notes about PDF and Excel.
- **The right side does not move**: it is as tall as the options (the grid stretches it) and its list keeps room for every line
  it can hold (`--xqn` lines of 27 px), the sum stands at the list's foot, 파일, "PDF로도 저장" and the two buttons below — so
  구성, 파일, 취소 and 내보내기 stand where they stand whatever is ticked.
- **Lighter boxes**: a ticked row has a #cdcdcd line (it was black), an unticked one #ececec; the ticks are drawn by the page
  (15 px, the same light line; dark when ticked).
- **FULL** is the name of the full form everywhere it is written (the choice, 모두 FULL, the tag at the right, the report's
  title and file name). The choice slides: the white piece is the control's `::before` and moves by `translate` (class `full`
  on `.xq-seg`), the line that says what the form gives and the tag at the right come in (class `j`, taken off and put on
  again). Off under html.mp-calm and the system's setting.
- **Several files at once**: Word, PPT and 엑셀 are ticks, not one choice of three (Word is ticked when the window opens), and
  "PDF로도 저장" opens the print window for the same report besides. The files come down one after the other, a moment apart;
  PDF alone is possible; nothing ticked turns the button off. A project's 엑셀 is still its schedule data, whole (its card says
  "일정 전체"; ticked alone it dims the options); the main page's 엑셀 is the list and the sheets that can be read back.
- **PPT** (schedule/pptx.ts, bundled to public/schedule-pptx.js, about 380 KB, fetched on demand; PptxGenJS 4.0.1, MIT): the one
  document model of 70-export.js laid out on 16:9 slides — a first slide with the title, the label and the company's mark, then
  every section under its heading, paragraphs as text and tables as tables, "… (계속)" on a new slide wherever the next block
  would not fit (a table that fits on one slide is not cut in two). What fits is estimated from the text. The file is written
  through the library's `exportPresentation({compression:true})`: `write()` of this version stores without compressing whenever
  an output type is named (3.8 MB for a report that is 160 KB compressed). Looked at by opening the file with python-pptx and
  converting it with LibreOffice; not opened in PowerPoint itself (there is none here).

tests: schedule-8 / 9 / 15 / 16 take Word off before they ask for 엑셀 alone; schedule-16 checks the window's words, the fixed
places, FULL and that a .pptx is made. Brought in step and not run.

## Meetings: cards that grow, fields typed in place, nothing for an empty field (owner, 2026-11-25, thirty-eighth round)

- **A card's three lines** (when and where, the agenda, who comes) run on as far as they must: a line wraps, the next keeps its
  distance (7.7 below the last line of the one before), the card is as tall as what it says. The row of cards (`.track`)
  stands in the section's flow for that — it lay over a section of a fixed height (441.7) and a long card was cut off by what
  followed; the section now has the title's room as padding (147) and 84.7 below the tallest card, so what follows moves down
  with it. Cards of one row still start on one line and have their own heights.
- **Nothing is written for an empty field**: no "—" on a card or in the list beside the calendar (the pictogram stands alone),
  no "-" in the meeting table (time, place, agenda, guests, 회의록).
- **Place, agenda and guests are typed in place** while a meeting's panel is edited (`.mt-in`, data-f mplace / magenda /
  mguests; schMeetInRead in 32-fields.js) — no small window with 취소 / 확인. What is typed goes into the item when the field
  is left, before whatever is pressed next can redraw the panel, and once more through readUrl before a save; Enter leaves the
  field, a paste comes in as plain text. The time is still picked from its list, the dates from the calendar.
- A meeting's lines are written whole in its panel too (they were cut with dots); a line that is one text keeps its pictogram
  beside its first line.
- Not done on purpose: the names of the guests are written as they were typed ("신성이엔지: 이지선 대표, 신성이엔지: 김연모
  사장 …"). The owner took that part back ("이 수정사항은 하지마 내가 직접 할거야").

tests: schedule-8 types the agenda in place and checks a card that grows; schedule-15 expects an empty cell. Brought in step
and not run.

## Small corrections of meetings and of the export window (owner, 2026-11-25, thirty-ninth round)

- **A meeting's panel**: the names of the fields in its left column stand closer to what they say (the column is 108 wide in
  the panel, 132 on the full page; it was 138 / 164). Only a meeting's panel (`.props:has(.mt-ln)`), only the left column.
- **A meeting card**: the pictograms of its three lines start where its title starts (30 from the card's edge; they stood 3.2
  further in). Faces that go to a line of their own stand 4 left of that (26): the stack has a margin of -4 and the room after
  the title is the title's own padding (8.6), so beside the title the distance is the 4.6 it was.
- **The export window**: a ticked row of 넣을 내용 has a pale grey ground (#f6f6f5; its choice 요약 / FULL a tone darker so it
  still shows).

## A panel's columns, marks in tables, research as a table (owner, 2026-11-25, fortieth round)

- **A panel's left column keeps to its own room**: what is shown or typed there ends 26 before the right column begins. It ran
  up to the names of the right column (액션, 리서치 …), and over them while a row was rested on or edited — most visibly in a
  meeting's panel since its lines are written whole. The rule is one for every panel of two columns: the page's own
  (`.props:has(> .rcol)`, panel and full page) and the schedule block's (`.sp-grid`). Panels of one column (research, the
  library, partners) had nothing to run into. On a phone the columns stand below each other and no room is kept.
- **The marks stand in tables too** ("표 형태로 바꿨을때도 … 빨간파란뱃지 다 뜨게"), at the upper left of the name: the meeting table
  and the research table through `dotsHtml(it,'tdots')` (what a card shows: green = new, red = I was called), the two lists of
  actions through schDotsHtml (the schedule's notices: red = something that concerns me changed, green = starts today) —
  the main table had them inside the name's text box, where its `overflow:hidden` cut them off; they are a child of `.nm`
  now, in both lists. The library's document table shows the red mark beside its green one.
- **Research as a table** ("리서치도 표형태로"): the switch (cards / table) stands beside the section's search box on the main
  page and on a project page; `aidc-view`.res, this browser's own. schResTable (84-tables.js) lists the same rows the cards
  show — the search, the pickers and the order are the section's own — ten a page: 날짜 · 제목 · 구분 · 담당자 · 최종수정 · 첨부.
  Nothing is written where there is nothing to say.

tests: schedule-15 checks the marks of a meeting row, the research table and the panel's gap. Brought in step and not run.

## Slides on the company's template; 요약 is one page a part (owner, 2026-11-25, forty-first round)

The owner handed over the company's presentation template ("내보내기에서 ppt 가이드는 이걸 사용해"), was shown a draft for 판교
AIDC, corrected it in PowerPoint and sent it back ("보내준대로 봐봐"), and asked: "요약을 체크하면 항목당 한 페이지짜리로" — the
overview of a project, all of it, on one page. schedule/pptx.ts was written anew for that; the Word / PDF report is as before.

- **The template is not in the repository** (the repository is public; neither the template file nor the owner's corrected
  file). Its rules are numbers in schedule/pptx.ts, measured from it: the slide (290 x 210 mm), the margins (text from 0.704
  to 10.723 in), the INDEX AREA that is the same on every page ("자료 제목 I 현재 대목차" upper left, where a title starts,
  the page number, the mark at the upper right of contents and dividers), one typeface in its weights (Freesentation: it has
  to be installed where the file is opened), the one accent (245,130,32), lines 0.5pt and 1pt on cover / contents /
  dividers, text boxes without inner margins, tables without upright lines. The two marks of the template are
  public/export/sunjin-ppt-cover.png and sunjin-ppt-mark.png (the company's own signature; decided here, told to the owner).
- **What the module is handed** (schXPptOf in 92-export.js, as `doc.ppt`): for a project `{kind:'proj', proj, parts, forms,
  full, op, dept, author, today}` — `proj` is the overview as it is kept (schXPptHead: figures, texts as lines, table,
  dates, titles), `full` every ticked part's blocks in FULL form (the one-page forms take as many rows as the page holds
  and count the rest in the caption); for the main page `{kind:'main', projects, sheets, …}`. dept is the workspace's
  organisation without "AI Data Center" (the owner's cover), author the member who exports.
- **The deck**: cover (the name and "프로젝트 보고서" as two lines of one size — the owner's), INDEX, then the groups
  프로젝트 상세 / 진행 현황 및 일정 / 조달 및 승인 / 미팅 및 협력업체 (a group of one part carries that part's name), the
  last page. Dividers stand before every group as soon as one ticked part is FULL; a deck of 요약 alone has none.
- **요약 = one page a part**: the overview (ovOne: the figures one under the other at the left, the texts / the table / the
  dates / the risks in two columns shared out by height, set between 10 and 8pt as it takes, the sources as one line), the
  state, the schedule (the phases as the template draws a schedule, the late and the coming work under it), procurement,
  gates, evidence, meetings, partners. **FULL** runs on: the overview as three pages (the figures page is the owner's own
  design — a black title, grey tabs for No. / group / stage / 집중 추진 in red / 기준일, no boxes, a unit set smaller when
  a figure is long, a description in brackets on its own line; then text + table + the dates as steps; then the four texts
  two by two), the lists as tables that continue ("(계속)").
- From the owner's corrections, as rules: body text 11pt (not 13); no "[사업 개요]" caption over the table; headings of a
  row of figures in black; a procurement package by its number alone ("01", not "설비01").
- The library repeats a paragraph's properties before every run; the module takes the repeats out of the written file
  (JSZip, which the library bundles anyway) so that the file is as the format says. `&` must not be put into the file's
  properties (title, company): the pinned library writes them unescaped and the file then opens nowhere.
- Not done: a 상세 타입 page with a block's attached pictures (the files would have to be fetched while the deck is made);
  the note under 사업성 지표 is not shown on the one-page form (no room in the figures' column).
- Seen in LibreOffice with a stand-in typeface only (no PowerPoint here): cover to last page for all 요약, all FULL, a
  mix, and the main page's list with a page / three pages per project; the files are well-formed and open in python-pptx.

tests: schedule-16 counts the slides of a 요약 and of a FULL deck and reads what the module is handed. Brought in step and
not run.

## The one page of an overview: the owner's design (owner, 2026-11-25, forty-second round)

The owner redrew the one-page form of 프로젝트 상세 in PowerPoint and sent it back: "이걸 기준으로 넣고 빼고 아마 많이 될거야.
이것도 가이드에 추가해놓고 내보내기 할때 이렇게 디자인을 뽑아줘." It is the measure for that page from now on (ovOne in
schedule/pptx.ts; the owner's file itself is not in the repository). It replaces what the forty-first round says about the
one page (two columns shared out by height, 10 to 8pt, a line of sources).

**The page** (inches; the index area and the title are as on every page):

| what | where / how |
|---|---|
| title | the project's name 23.52pt bold black, its sub line beside it 14pt bold grey (A6A6A6) |
| grey tabs | y 1.29, 0.255 high, 13pt bold (767171; 집중 추진 C00000), fill F2F2F2, edge AEAAAA 0.5pt, 0.085 apart: No. · 구분 · 추진 단계 · 집중 추진 · 최초자료 · 기준일 |
| upright lines | x 2.55 and x 6.81, from 1.97 to 7.57, D9D9D9 0.5pt |
| column 1 (x 0.704, 1.62 wide) | 핵심 지표, then 사업성 지표 0.33 further down. A title 9.5pt bold, NO line under it; 0.22 below it the first figure: 13pt SemiBold in the signature colour (0.24 high), right under it what it is, 8pt light 595959 (line spacing 110%); 0.11 to the next figure |
| column 2 (x 2.86, 3.66 wide) | 사업 개요: its text, and right under the text its table WITHOUT a title of its own (label 0.97 bold / value 2.67 light, rows 0.22); then 추진 일정 as a table (시기 0.96 · 내용 1.99 · 상태 0.71, a head row) |
| column 3 (x 7.10, to 10.723) | 추진 현황 및 주요 특성, 입지 및 전력 인프라, 사업 구조 및 수익 모델; then 주요 리스크 및 검토사항 |
| second row | 추진 일정 and 주요 리스크 begin on ONE line, 0.27 below the taller of the two upper parts |
| type | titles 9.5pt bold black; body 8pt light, line spacing 112%; a text of several lines is a list with a small mark in the signature colour 0.05 left of the column; table text 8pt |
| not on the page | sources, the note under 사업성 지표, any line under a title, any box |

**When content comes and goes** (the owner expects much of that): a block the project does not have is left out and what
follows closes up; a figure too long for the column is set smaller (its units first); the figures' column tightens its
distances, then its sizes (13/8 → 12/7.5 → 11/7 → 10/7). The two columns keep the owner's 8pt as long as they can: the
second row's distance is given up first (0.27 → 0.2), then the size (7.5, 7), then the common line of the second row (each
column for itself), and only at the end are the blocks shared out between the two columns by height. Lines are counted
there as the owner's page has them (without the twenty-fifth the other pages keep in hand), because that page is the
measure: 사업 개요 of 판교 is five lines at 8pt.

The same page is what the main page's export gives for every project. The tabs under the title are 16pt on the page of
figures of the FULL form (the owner's earlier correction) and 13pt here: `chips(s, list, sz)`.

Seen in LibreOffice with a stand-in typeface, beside the owner's page: the same places and sizes for 판교; the other
seventeen projects of the list each on one page (the dense ones at 7 to 7.5pt). tests: nothing new to count (schedule-16
still counts five slides for a 요약 of two parts). Not run.

## The contract pictogram, and what a title pictogram is (owner, 2026-11-25, forty-third round)

The owner asked for 계약서's pictogram to be redrawn in the manner of 액션 · 리서치 · 미팅, keeping the draft's idea: a rolled
sheet, two lines of writing. What the three have in common, read from their drawings, is the rule a title pictogram follows:

- **one solid shape in one colour** — a silhouette, never an outline; it carries no colour of its own, the title gives it one
  (`.sch-title .sch-ic .pict *{fill:#000}`), so a `fill` attribute on the path would keep it grey;
- **details are cut out**, not drawn on: the hole of the tag, the lines of the sheet, the gap between the two heads — each
  about 6% of the picture thick, with round ends;
- **soft corners** (a radius of about a tenth of the picture) and at most one telling cut (the tag's point, the folded
  corner);
- **no more than three things inside**;
- the shape fills about nine tenths of its square and sits in its middle.

`pic-contract` (original.html) is drawn so: a sheet with round upper corners whose lower end curls into a roll that stands
out at the left; the gap between sheet and roll and the turn of the paper's end are one cut; two lines of writing, the
second shorter. View box 0.25 0.3 13.4 13.4. It is drawn the way it is shown: the two rules of 85-contracts.js that
mirrored the draft and gave it an outline are gone (they would turn the roll to the other side and fill the cuts).

Seen on a project page beside 미팅 — light, dark, a phone. tests: none speaks of the drawing. Not run.

## The partner list: a description is cut with dots (owner, 2026-11-25, forty-fourth round)

A partner's description had grown (project names, the meetings it took part in) and ran on in the list — over the column of
meetings and out of the table. In the list it is one line now, cut with "…" at the end of its own column (`.ds > .e`; line
breaks are written as spaces there); the cell's title carries the whole text, and the panel shows it whole as before. The
column of meetings keeps to its own width too. For both pages (the cell's rule is not under `.sch-on`).

## A partner's description after the move into the body (owner, 2026-11-25, forty-fifth round)

Another change of the same day gave a partner a body (본문) and moved every existing description into it, once, on the
server (partner-description-migration.mjs; `desc` is empty since, the text is in `body`). The list then showed an empty
설명 column and the panel "없음" — the owner: "오류생겼어 해결해".

Nothing was moved back (the body is that change's own, and the live database cannot be reached from here). What is SHOWN
as a partner's description is `partnerDesc(p)` (original.html): the short description when there is one, otherwise the
first paragraph of the body — in the list (one line, cut with dots), in the panel while it is read (three lines of it at most there: the whole
text stands right below as the body), in the report's partner table; the list's search reads the body too. While a partner is edited the field holds only the short description
itself (its hint says what is shown when it is left empty), so nothing derived is ever saved.

## A partner's panel: fields and body under the title again (owner, 2026-11-25, forty-sixth round)

"상세보기 내용들이 겹쳐서 안보이잖아": since a partner has a body (another change of the same day) its panel wraps the fields
and the body in `.partner-content`, which stands in the flow; the panel's rule that places the fields (`.panel .props`,
114.8 from the left, absolute) no longer applied, so the names of the fields and the body began at the panel's very left
edge — cut off and out of line with the title. The wrapper now takes the title's room (114.8 from the left, 116 from the
right in a panel; the full page's measures in `.ipage`; nothing on a phone, where the panel's padding is the room), and the
body's field while it is edited has no margin of its own. Seen in the panel at 1920 and 1536, read and edited, and on a
phone. A partner opens only as a panel (it is not an item: no full page).

## Linking with a search box; the export window's rows (owner, 2026-11-25, forty-seventh round)

- "관련미팅, 액션에 연결 · 눌러서 추가 / 해제 이런거 삭제하고 검색바 넣어줘": the small window that links an item to meetings,
  actions or research (a contract's 관련 미팅 / 관련 액션 and every other item's links) has no line of instructions any more;
  a search box in the page's own design (grey ground, the search pictogram, an x once something is typed) stands at its top
  and the list scrolls under it (schLinkPick, schedule/ui/93-linkpick.js; `.pop.lp`). What is linked stands first with its
  x; a press adds or takes away a link and the window comes back at its field with what was typed and where the list was,
  so several are linked in one go; Escape or a press outside closes it. A contract's actions are still the contract
  section's own candidates (schContractActionCandidates). The `?v=1` page keeps its old menu.
- The export window: the tick in a box is a little heavier (2.1 for 1.6); a part's whole row ticks and unticks it — its
  name, what it holds, the room around them — only 요약 / FULL keep to themselves (a part without content stays off).

Seen in a contract's panel (search, add, take away, the window coming back) and in the export window. Not run: the suites.

## A partner's projects in their own colours; an x to take one away (owner, 2026-11-25, forty-eighth round)

- The tags of 관련 프로젝트 (the partner list's column and the open partner) were all one green: each is drawn in its
  project's own colour now — the project's `pj-*` class, the same as the calendar's pills (`.pt-project-tag.pt-pp`).
- In the open partner a tag has a small x after its name (`[data-pt-project-off]`): a press takes that project away at once
  (the same path as the picker: the project's overview is locked for the moment, saved, released). The name still opens the
  picker.
- The picker (관련 프로젝트 · 복수 선택) marks a chosen project with an x at the right of its row and a grey ground, as the
  link window does; no tick at the left any more.

## Final audit (owner, 2026-11-26: "기능이나 작동에 문제없는지, 디자인에 일관성이 없는부분은 없는지 쭉 체크해봐")

Every screen of the combined page was walked on the local server (main page, project page, the five kinds of panel, the
libraries, the export window, the window that makes a project, the my page, the archive, dark mode, 1536 wide, a phone and
the ?v=1 page): no error in the console, no failed request of the workspace, the tabs, both views, the searches, the
calendar's arrows, edit + cancel of the overview, a meeting, an action and a partner, and the link picker all work. The
styles of buttons, fields and titles were gathered from the pages and compared. Four things were made one:

- **Section titles**: 프로젝트 and 협력업체 목록 kept the first design's 29px / 600; every other title is 28px / 700 (액션 is
  the measure). `.sch-on .sec-title` now gives all of them the same.
- **Empty values in a panel** are light grey (#c4c4c4): a meeting's 액션 / 리서치 "없음" (linkChips) and its 최종수정일자 "-"
  were black.
- **저장 while a panel is edited** is the black button everywhere: a partner, a link card and an archive card (shead) had the
  white one.
- **Meeting cards**: the third card on had 6px less padding at the bottom (`.mcard.sm`, the first design's fixed places), so
  two cards with the same lines differed in height.

Left as they are (designs the owner chose, said in the report): two kinds of table (the 자료실 / 협력업체 lists with a line
under every cell, the schedule tables with whole lines), cards of a row that end at different heights (meetings, research),
프로젝트 and 협력업체 목록 without a pictogram, the overview's own outlined 저장.

## The login screen, 자동 로그인 and the overview's 저장 (owner, 2026-11-26)

"프로젝트 개요의 저장은 검은버튼으로 바꿔주고, 로그인화면에 그레이영역으로 그래픽 들어갈영역 잡아놓은거 일단 없앤 뒤에 타이틀을
SUNJIN AIDC Workspace 로 해줘. 그리고 자동로그인 체크 할수있게 만들어줘."

- The overview's 저장 (`.rmeta .rbt .edit`, class `save` while editing) is the black button of the panels.
- The login screen: the grey square (`.logo-ph`) is gone, the title reads "SUNJIN AIDC Workspace", the form stands in the
  middle (사번, 이름, 자동 로그인, 로그인; a message below the button). On a phone the same order, centred.
- 자동 로그인 (the first design's hidden "로그인 유지" box, named and shown): ticked, the login is kept in localStorage as
  before and survives closing the browser; not ticked, it is kept in a cookie without an end date (`aidc-tok`), which every
  tab shares and the browser forgets when it closes. The Worker hears `remember` with the login, keeps it in
  `live_sessions.keep` and gives the file cookie no Max-Age for such a login. Not ticked at first; the browser remembers the
  last choice (`aidc-auto`). A page of an older build sends nothing and is kept, as before. A browser set to restore the
  last session may keep cookies without an end date after a restart (the browser's own choice).

## The schedule's chart in the reports (owner, 2026-11-26, forty-ninth round)

"ppt나 워드로 내보내기 했을떄 액션 일정 내보내기 하면 그래프도 같이 위에 나오게 해줘 디자인은 내가첨부한 가이드 대로 해서. 풀버전으로
하면 각 단계별로 그래프가 1장씩, 그 사이에 리스트가 나오는 형태로".

- 액션 일정 in Word / PDF / PPT starts with the gantt of the phases: a bar per phase with its end date, the milestones as
  diamonds under it, today as an orange dashed line, the expected opening as a grey one, the phase's count and progress at the
  left. In FULL every phase follows on a page of its own: its chart (a bar per task — grey done, orange late, red CP, dark the
  rest; a milestone a diamond), then the list of its tasks. The old table "단계별 진행" is gone (the chart carries it).
- One layout for every file: schedule/ui/95-gantt-export.js — schXGanttData (what), schXGanttLayout (rectangles, lines,
  diamonds, texts in inches). The PPT module draws the items as shapes in the template's typeface (pptx.ts ganttDraw, so the
  chart can be edited in PowerPoint); Word and the print window get a picture of the same items (schXGanttPng, 200 dpi,
  Pretendard in place of the template's typeface) across the whole width of the sheet (`wide`, SCH_DOC.text). Change the look
  in the layout, never in one file only. The blocks: `{k:'img', gantt, wide}` and `{k:'brk'}` (a page break before a phase).
- The range of a chart: from the first month to one month past the last end, at most to seven months past the expected
  opening (the chart of the phases) and at most four years; what runs on is cut with "→ end date" and a note in the legend.
- A phase of many tasks still gets ONE page (the owner's word): its rows grow thin and the names small (74 tasks: about 4.5pt on
  a slide). Splitting such a phase over two pages is a choice for the owner.

## The Excel format (owner, 2026-11-26, forty-ninth round: "엑셀은 … 요거 대로 각 요약형태랑 풀버전 뜯어만들어. 이걸 반대로 넣었을때도
정상적으로 데이터가 입력될수 있게 형식 가이드로 등록도 하고")

The 엑셀 of a project's export window follows the parts that are ticked and the form of each, in the form of the owner's guide
workbook (v0.9.1 — confidential, NOT in the repository; its rules are kept as numbers in schedule/ui/96-xlsx-export.js
SCH_XG_HEAD / SCH_XG_LOOK and schedule/xlsx.ts makeGuideBook). schXlSpec builds what each sheet holds, makeGuideBook writes it.

| part | 요약 (for reading) | FULL (loads back as it is) |
|---|---|---|
| 진행 현황 요약 | 검토요약: 기준일, 운영개시 예상, 진행률, 지연, CP / 근접 | 검토요약: the workbook's own rows (sourceProjectSummary) with 기준일 and the counts brought up to date |
| 액션 일정 | 마스터스케줄: the phases only, as a gantt | 마스터스케줄 (phases and tasks), 단계별업무분장 (32 columns), 업무연결 (19 columns) |
| 외부설비 조달 | 외부설비 조달대장: 7 columns | 외부설비 조달대장: the guide's 27 columns |
| 승인게이트 | 승인게이트: 5 columns | 승인게이트: the guide's 9 columns |
| 근거 및 확약 | 근거 및 확약 요약 (count per kind) | 책임경계, 전제와참고자료, 원자료대조, NVIS일정검토, 오프테이커 후보검토, 보완·확약관리 |
| 사업 개요 / 미팅 / 협력업체 | sheets of their own (사업개요, 미팅, 협력업체) | the same, whole — never read back |

- The guide's manner: sheet names, order, title (row 1 or 2, Arial 16 bold #17365D), notes (#617188), the head in the guide's
  row (#203D62, white, bold; 업무연결 / 보완·확약관리 #203C60), bands #F1F5F9 where the guide has them, the guide's widths, frozen
  corners, no grid lines. 마스터스케줄 as in the guide: head in row 5 (months over the days), the days' serials in the thin row 6,
  five rows a phase (band #E1E8F0, line #172B4D) and five a task (bar on the three middle rows: CP #C62828 when the slack is 0
  days or less, 주의 #EBA43A up to 14 days, #4472A5 the rest; progress #1B3658 on the middle row), one column a day (0.3125).
  What is not taken over: formulas (values only), conditional formats (the cells are painted), 운영영향 분석 (the app calculates),
  lists of allowed values.
- Values: 시작일 / 완료일 = the managed dates (members' changes included), 예상 시작일 / 예상 완료일 = the engine's forecast,
  WBS = the task's KEY (`wbs`, never `schNo`: a task is matched by it when the file comes back), the rows of 단계별업무분장 in the
  plan's own order. A gate / commitment / assumption a member added comes out as an ordinary row ("추가"); loaded back, the
  member's own copy is taken out (schUpMerge), so nothing stands twice.
- 요약 or FULL is written into a hidden sheet `__AIDC_EXPORT` (`{project, exported, forms:{sheet:'sum'|'full'}}`); readSheets
  leaves every 요약 sheet out with the note "요약형으로 내보낸 시트라 보기용입니다…". A FULL file loaded back changes nothing
  (checked on 판교: 233 tasks, 511 relations, every record — "변경 없음").
- tests: schedule-16 checks both (charts per phase; FULL back = same, 요약 = nothing). Brought in step, not run.

## The owner's standard guides for the exports (owner, 2026-11-26, fiftieth round)

"내가 보내주는 파일들이 내보내기 할때 표준 가이드가 되는것들이야. 이것들을 기본가이드로 등록하고 써." Six files of the 판교 report:
PPT 요약 / FULL, 엑셀 요약 / FULL, Word 요약 / 액션 일정 FULL. They are NOT in the repository (the repository is public and they
hold the project's data and people's names); their rules are written here and in the code.

- **PPT and 엑셀**: the two PPT guides and the two workbooks are what the app wrote that morning, unchanged (compared shape by
  shape and sheet by sheet: the same pages, positions, sheets, widths, merges and fonts; only the data differs). They stand as
  they are: schedule/pptx.ts (the forty-first / forty-second / forty-ninth rounds) and makeGuideBook (forty-ninth round) are the
  guide. Do not change their look without the owner.
- **Word** (and the print window, which is the same report): the owner reworked the Word files; every difference is now a rule
  (SCH_DOC / SCH_DOC_TONE / schXCell in schedule/ui/70-export.js):

| what | the guide |
|---|---|
| the page | margins 18 mm left and right (1021), 17.5 mm top (992); the title's label ends at 9923 (right indent 396); the head line reaches 342 into the right margin |
| text | 15.5 pt lines (310 exact); a short note ("외 n건 (FULL에 전체 수록)", the count of gates) 12.5 pt; text before a table is kept with it |
| tables | the sheet's whole width (9889): a first column of 2689 without lines that holds the section's title when the section opens with the table; rows 8 / 8 and 292 exact, never split, the head repeated on a new page; the meetings left-aligned |
| colour | 상태 / 확약 상태 bold in colour: 완료 · 승인 · 확약 177809, 진행 116DA3, 예정 · 계획 · 미확약 626262, 목표 8135A4, 확인 전 886008, 보완·반려 AF3333; 지연 D30000 bold |
| 진행 현황 | the sentence's figures bold (progress, the opening), "지연 n건" and "n일 지연" red; in the table 운영개시 예상 bold, the progress bold grey (0 %) or green (1F8E00), "지연 n" red |
| spacing | 40 before a table, 120 after it, 240 after the last table of a section, 200 after a section |
| 액션 일정 요약 | ONE line "3. 액션 일정 ⇥ 전체 단계 간트", a line 운영개시 예상 · 일정 기준일 · 전체 n건, the chart of the phases — no lists |
| 액션 일정 FULL | per phase two pages, each opening with "3. 액션 일정 ⇥ n) 단계  \|  상세 간트" / "…  \|  업무 목록": a line 업무 · 완료 · 진행률 (green above 0) · 기간, the chart of its tasks; then "업무 n건 · WBS 순" and the list across the whole width (WBS · 업무 · 시작 · 예상 완료 · 상태 · 담당 · 지연; 9.5 pt; widths 640 / 3540 / 1220 / 1220 / 1350 / 1000 / 919). No chart of all phases, no lists of late / coming work in FULL |

- **The chart in Word** is the Word guide's, not the slides': schXGanttDocLay in 95-gantt-export.js (measured from the guide's
  pictures, drawn at 320 dpi across 9889 twips). 전체 단계 간트: 개발 단계 (n) | 진행률 | 예상 일정, rows 0.256 in, a dark bar
  (494949) with its end date in white, milestones as open diamonds under it, quarters on the axis, 일정 기준일 a green dashed line,
  a phase ending 18 months or more after the next latest drawn into a short piece at the right ("// … 축 생략"). 상세 간트: WBS
  bold, the name, a thin grey bar (777777) per task, months on the axis, rows 0.334 down to 0.197 in; more than 34 tasks stand in
  two columns ("왼쪽 열에서 오른쪽 열 순서로 읽습니다"). The PPT keeps schXGanttLayout. So the rule of the forty-ninth round "one
  layout for every file" now reads: one layout per guide — change the Word chart in schXGanttDocLay, the slides' in
  schXGanttLayout.
- schXProjDoc(pid, {…, ppt:1}) gives the slides their blocks as before (the chart of the phases + late / coming lists + a chart
  and a list per phase); without `ppt` it gives the Word guide's. New blocks for Word / print: `sh` (the section's title + what the
  page holds, `brk` for a new page), `stat` (a line of figures, `v` 'ov' | 'ph'), `note`, a table with `full` (across the whole
  width) and `kind` ('state' | 'meet' | 'tasks').
- The window's line for 액션 일정 says what each form holds now ("전체 단계 그래프 (PPT: 지연 · 60일 안 목록)", "단계마다 상세 간트와
  업무 목록"); its list says "그래프" for a part that is a chart only.
- **Pictograms of the files** (owner: "내보내기 이쪽에 각각 파일형식에 맞는 픽토그램 넣어줘 컬러까지해서"): each file card of the
  export window has a page with a folded corner and a badge with its letter, in the colour the program is known by — Word 2B579A
  (lines), PPT D24726 (a chart), 엑셀 217346 (a grid); schXFileIc in 92-export.js, `.xq-fic`.

- **The AI trial projects' title line** (owner: "여기에는 왜 프로젝트 삭제 픽토그램이 안뜨는지 확인해보고 수정해"): AI적용테스트 /
  AI업로드테스트 draw a head of their own (schAIHead in 89-ai-project.js, another session's file) that had no export and no delete
  pictogram. schRepHead now puts both into it (schRepTitleTools in 88-report.js, the buttons schRepExpBtn / schRepDelBtn shared
  with every project's head), left out while its overview is edited; 89-ai-project.js itself is untouched.

Checked: the app's 요약 Word file has the guide's 3 pages and the FULL one its 21 (LibreOffice), page by page against the guide;
the print window's PDF the same; the export window light and dark. tests: schedule-16 checks the blocks of Word 요약, the charts
of Word and of the slides, and the pictograms. Brought in step and not run.

## 개요 업로드 reads Word, PPT and the report's PDF (owner, 2026-11-26, fiftieth round)

"개요 업로드에서 pdf나 ppt, 워드, 엑셀을 각각 업로드할때 내용만 맞으면 그대로 프로젝트 페이지에 개요 업로드가 돼?" — "ㅇㅇ 그렇게
진행해줘". 개요 업로드 (and the window that makes a project) take .pdf · .docx · .pptx · .xlsx · .json. Nothing is sent anywhere
and no language model is called: the files' own words and tables are read by the overview's titles (SCH_DOC_HEADS) and the heads
of its tables, as the Excel file always was. schedule/ui/89b-docread-office.js:

- **Word**: the zip is opened in the browser (schUnzip: DecompressionStream 'deflate-raw', no library), word/document.xml becomes
  blocks (schDocDocxFlow: paragraphs, tables with their rows; the sheet's first column without lines is recognised as the
  section's title). schDocWordSheets reads the head line ("name ⇥ No. n | 구분 | 추진 단계"; the main page's report "… 개발검토
  리스트 ⇥ 기준일 …"), the numbered sections 진행 현황 and 사업 개요 (the others — schedule, gates, … — are not the overview),
  on the main page's report a project per section titled with its name (and its line "구분 · 단계 · 집중 추진 · 최초자료일 ·
  기준일 · 담당자") and the list table. schDocFlowEntry turns the blocks into the entry: a head "T | 값" = figures (the report
  writes caption | value), "구분 | 내용" = the table (비고 = the memo), "시기 | … | 상태" = the dates, "항목 | 내용" = the label
  values (추진 단계), a title paragraph = the text under it ("• " lines a list).
- **PPT**: presentation.xml gives the slides' order; every text box and table with where it stands and its type size
  (schDocPptxSlides). schDocPptSheets: the project from the page's title line ("name 프로젝트 보고서 I …", or the name in large type
  on the main page's report), the grey tabs (No. · 구분 · 추진 단계 · 집중 추진 · 최초자료 · 기준일), the sub line; every element
  belongs to the title beside it on its line, else the nearest title above it that it stands under, else the nearest title above
  (a row of steps wider than its title). Figures are the large type in the largest one's colour, their captions what stands under
  them ("(…)" set on a line of its own for the room joins back); FULL's steps of 추진 일정 are a date box and the "state / what"
  box under it; "[기준일: …]" is the date of the figures.
- **PDF of the report** (the print window's sheet): the tables are found by their rules — pdf.js hands every drawn path with its
  box (schDocPdfRules follows the transformation), an upright rule bounds a cell from its top to its bottom, so a row is the cells
  that share top and bottom and a cell's words are those inside it, however many lines they take (a Korean word or a number cut at
  the cell's edge joins without a space). The sections' titles are the left column, the rest is text (schDocPdfFlow), read by the
  Word rules. Only a PDF with a report's head line is read so, and both readings (this and the review list's, schDocPdfSheet) are
  made: the one that finds more is kept — the owner's review list PDF still gives its 18 projects.
- Checked on 판교 (export, read back, schDocApplyTo): Word 요약 / FULL / every part FULL / the main page's 요약 and FULL, PPT the
  same five, the print window's PDF the same five — **0 cells changed** each time; Excel as before (FULL loads back unchanged).
  The owner's six guide files are read too (what differs is the live data, not the reading). A Word file saved again in Word
  (the owner's guide: Word joins tables that touch) reads the same.
- Not read: .doc / .ppt / .xls / .hwp (said so), scanned PDFs (pictures), titles renamed per project in a hand-made document.

## The projects' table: the star (owner, 2026-11-26, fiftieth round)

"프로젝트 선텍에 표형태로 봤을때도 즐겨찾기 별모양 넘버랑 프로젝트 사이에 넣어줘": a column of 34 px between NO. and 프로젝트 with
the cards' star (grey outline, yellow when on; schRepStarT); a starred row stands first as a starred card does; pressing it does
not open the project. The column is `.pfav` — never `.pst`, which is the page's status pill. The table's smallest widths now add
up to 1110 (the rule of the thirtieth round: no more than 1138).

## Research cards: one weight for 구분 and title (owner, 2026-11-26, fiftieth round)

"리서치에 카드 형태로 보이는 곳에만 구분이랑 그외 제목까지 굵은 폰트굵기로 통일": on a research card the bracketed 구분 and the
title are both 600 (the card title's weight); the research table keeps its bold 구분 and regular title.

tests: schedule-16 checks the round trip of Word / PPT, the star column and the cards' weight. Brought in step and not run.


## 액션 in a window of its own (owner, 2026-11-29, fifty-first round)

"액션 일정의 우하단에 액션관계도처럼 전체보기 뱃지를 하나 달아주는데, 디자인은 새창에서 열어보기 픽토그램처럼 생긴걸 넣어줘. 이걸
누르면 새 창에서 일정이 보이게 될거야. 사이드바 등 다른 ui없이 좌우여백도 현재의 1/2정도로 줄이고 화면에 꽉차게 하고 확대도 되게.
접었다 펴는게 되는 기능을 만들어줘." — then: "리스트하고 관계도도 새창에서 보이게해놔". schedule/ui/97-act-solo.js.

- The badge (`.act-pop`, `[data-actpop]`, schActPopBtn): the relation map's 44 px button (radius 10, the page's button shadow) with a
  pictogram of a square opened at its upper right and an arrow leaving it; 22 from the right and 22 from the foot of each view
  (the chart: 30, above its scroll bar; the list: inside `.sch-lbox`, the list box without its pages; the map: the line
  "업무 n건 · 관계 n건" moves left of it). A phone has none.
- Pressing it opens `?solo=act&tab=<view>#page=project&proj=<id>` in a tab of the browser (owner, same day: "인터넷창에서 하나
  새로 열리게" — no popup window any more; one tab per project, `aidc-act-<id>`, reused when it is open; a blocked one says so in
  a toast). The tab gets a copy of the page's sessionStorage, so the pickers go along; `tab` is read once and taken out of the
  address, so a reload keeps the view chosen in the window.
- The window is the app itself (html.sch-solo, set by the head of original.html before anything is drawn): no sidebar, logo, top
  bar, notice, overview, other section or footer; fitLayout gives it no sidebar and sides of 72 (half of 145). `--sbw: 0` and
  `--L: 72` are !important there: a sidebar width the browser remembers (localStorage aidc-sbw) is written on #app itself and
  pushed the whole window right by it (found by the owner the same day). The section's title is the page's — 액션, its three
  tabs, +, 라이브러리 and the search (the + and the library open in the panel as on the page). Every view is as tall
  as `--schh` here, and schSoloFit sets `--schh` so that the section ends 24 above the window's foot (schMount: before drawing and,
  when that changed it, once more).
- (2026-11-30, owner: "이 버튼들 싹 없애고 판교 AIDC라고 써진거 위로 위치를 옮겨") the window has no tools of its own any more:
  the − / % / + zoom, 모두 펴기 / 모두 접기 and 닫기 of the first version are gone, with the Ctrl + wheel zoom of the chart. Phases
  fold by their triangles and the map zooms by the wheel and its fit badge, as on the page. The project's name stands above the
  title (`.gs-proj`). The pickers' row holds (i), 업로드 and 내보내기 with a red PDF pictogram (schActPdfBtn): a menu of 요약
  (전체 WBS 요약, A1 1장), FULL (요약 + 단계 상세) and, when the phase picker shows one phase, that phase's detail alone — the A1
  sheets below. The window's title is "<project> · 액션".
- 업로드2 (another session's trial, schUp2Btn in 83-upload2.js) has no button anywhere any more (owner, 2026-11-30: "업로드2 버튼도
  다 없애주고"); its code is left in place.
- Everything else is the site's: login, live updates, bars pulled, relations, the panel of a task (it opens from the top there).

tests: schedule-16 checks the three badges, the window's frame (also with a remembered sidebar width), the title's +,
라이브러리 and search, the views' height, the chart's zoom and folds, the map's zoom and the tools of each view, and that a page
opened with a login never shows the login form.

### The login form does not flash (owner, 2026-11-29: "로그인 창 잠깐뜨는거 불편해")

A browser that has a login (localStorage `aidc-token` or the cookie `aidc-tok`) gets `html.tok-wait` from the head of the page:
the login overlay stays white with its form hidden while /api/state is fetched. shared-client.js takes the class away when the
app shows (sharedStart), when there is no valid login after all or the start fails (the form then shows as before), and after
8 s at the latest (tokWait). A browser without a login sees the form at once.

## 액션 일정 as the owner's A1 sheets (owner, 2026-11-30, fifty-first round)

"액션일정을 pdf 내보내기 하면 내가 첨부한 pdf가이드대로 내보내지게 만들어줘" with two A1 sheets (841 × 594 mm landscape, printed
from Chromium): "판교 AIDC 통합 개발 일정 — 전체 WBS 요약" and "판교 AIDC — W1 사업정의·RFP / W2 사업성·권리 상세 일정". They are the
standard of the action schedule's PDF; never commit them (the repository is public). schedule/ui/98-act-a1.js draws both from
the calculated plan as HTML in mm and prints them through the browser (schPrintFrame, shared with the report's print; 대상
'PDF로 저장'), like the guides were made.

- Common: title 25pt navy (#1E2B4D) with a line under it in 9.5pt, figure cards at the top right, a navy rule, the legend
  (CP ≤ 0 #C62828 · 주의 1–14 #EF8A1D · 15 and more #2F6DB5 · outside the operation path #8F98A6 · 완료 #2E8B57 · 조건부(미발동)
  hatched · ◆ 승인게이트 black · ◆ 마일스톤 blue), a navy table head, phases on #E7ECF5, a footer with the source file, the status
  date and "A1 (841×594mm) · n / N". The colour of a bar is the task's criticality from the engine (slack to the operation date);
  done and conditional (schStatus "조건부 미발동") come first.
- 요약 (schA1Summary): columns WBS 40 · 작업 104 · 시작 18 · 완료 18 · 기간 15 · 여유 13 mm and months from the first task's month to
  7 months after the operation date (years over months; ▶ = ends beyond). When the tasks do not fit 80 rows they are summed up
  per phase (schA1Rows): a gate's task is a row of its own, the rest are cut into rows of consecutive WBS numbers (schA1Cut: rows
  of about equal size, cut preferably where a task does not follow the one before it). A row's words: the names when they fit,
  a chain "A → B → C" / "A → … → C (n건)", otherwise "A 외 n건"; its WBS "W1.6~W1.9, W1.11"; its float the smallest of its tasks;
  a bar per task and ◆ with "mm/dd" ("G1 mm/dd" for a gate). Figures: 운영개시 관리목표 (operation date − delay), 조건부 예상,
  예비기간 (the days of the tasks named 예비기간), CP 업무, 데이터 파일 (the date in the source file's name).
- FULL = the summary and the detail sheets (schA1DetailPages / schA1Detail): phases share a sheet while they fit (about 36 tasks,
  schA1Fits), a larger phase runs over several (n/m). A row per task sorted by start: WBS · 작업명 · 시작 · 완료 · 기간 · 선행 WBS ·
  후속 WBS (FS plain, SS / FF marked) · 승인 / 실행 역할 (A / R) · 완료기준·조건 · 여유, and the time in thirds of a month (1~10 ·
  11~20 · 21~말일, at most 24 months). Below: 핵심 마일스톤·게이트 (gates first, at most six) and 선행·후속 WBS 연결 상세 in four
  columns (dashed = a task of another sheet); what does not fit its box is written smaller (schA1Fit, measured before printing).
  Figures: each phase's period, the sheet's gates, 데이터 파일.
- Where: 내보내기 in the window of its own (요약 / FULL / the phase shown), and the export window: a PDF of a report that holds 액션
  일정 prints that part as these sheets inside the A4 report, in the form chosen for it (named page `a1`; Chromium writes A4 and
  A1 pages into one file). Word and PPT keep their forms.

tests: schedule-16 checks the window (no tools of its own, the name above the title, 업로드 · 내보내기, no 업로드2) and the sheets
(the summary's rows and pages, FULL's detail sheets, the report's A1 part). Brought in step.

### 개요 업로드 and the app's own reports, again (fifty-first round, found by the regression run of 2026-11-30)

The round trip of the fiftieth round (a report of the app read back changes no cell) had come apart: the PPT's contents page
(INDEX: "사업 개요 04 · 사업 구조 및 수익 모델 05 · 진행 현황 요약 07") was read as blocks and wrote its page numbers into 사업 개요
and 사업 구조; texts with empty lines or indented lines came back without them and counted as changed; and since the shared fields
of the list (lsite / ldev / lload … , 2026-11-27) the main page's report writes the list's cells, which came back as values of
their own. Now schDocPptSheets skips a contents page (INDEX / CONTENTS / 목차), and schDocApplyTo leaves a value alone when it differs
only in spaces, indents and empty lines (schDocBare) or when a cell of the list says just what the list shows anyway
(SCH_DOC_LIST). Word / PPT, 요약 / FULL and the main page's report read back with 0 cells changed again (schedule-16).

### The works of the A1 sheets, and the two standards of 액션 일정 (owner, 2026-11-30: "워크별로 선택해서 PDF출력 할 수 있게 하기.
### 프로젝트 내보내기에도 적용 … 액션일정에 관해서는 PDF랑 엑셀 가이드가 되는것들을 둘다 등록하고 내보낼 수 있게 하면 됨")

- The standards of 액션 일정's export are two: the PDF = the owner's A1 sheets (98-act-a1.js, above) and the Excel = the guide
  workbook's form (schXlSpec / makeGuideBook, forty-ninth round; FULL loads back unchanged). Neither guide file is committed.
- Works (W1 … W8, the phases): schA1Pages(pid, {form, codes}) keeps the summary sheet ("… — W1·W2 WBS 요약", its rows, its months)
  and the detail sheets to the phases in `codes`; without codes it is the whole schedule as before.
- The window of its own: 내보내기 opens a panel (`.a1-pop.a1-sp`, schActPdfPanel): the works with 전체 (they start as the phase the
  picker shows, else all), 요약 / FULL, the files PDF (A1, the number of sheets) and 엑셀 (가이드 양식 · always every work, so that it
  loads back), 내보내기. Both files can go at once (the Excel first, then the print window).
- The export window: the row 액션 일정 has a button 워크 (`[data-xwwk]`, "워크 전체" / "W3" / "워크 n개") with the same list
  (`.xw-wk-pop`, above the dialog); the PDF prints the part as the A1 sheets of those works. Word, PPT and 엑셀 keep the whole schedule.

### 개요 업로드 in red (owner, 2026-11-30: "개요업로드 버튼 빨간색으로 칠해줘")

- The overview's 개요 업로드 (`.rmeta .rbt .upx`) is drawn in the red of 내보내기 (#C4302B): its words, its pictogram and a frame of
  that red at 38 %, a pale red ground on hover. 수정 beside it stays grey.

## The guides of 액션 일정's Excel, and the names of the files (owner, 2026-11-30, fifty-second round: "액션일정에서 엑셀로
## 내보낼때는 이것들중에서 골라서 요약인지 풀인지 맞는 가이드에 따라 내보내게 … 파일명은 판교AIDC 마스터스케쥴 업무분장_(내려받는 날짜)
## 이런식으로 하고, 다른 파트 다운받을때도 이런식으로")

The owner sent three workbooks (NOT in the repository — they hold the project's data and people's names):

| file | what it is | the guide of |
|---|---|---|
| 판교AIDC 마스터스케쥴 업무분장 v0.9.1 (2026-11-03) | the original master workbook, thirteen sheets (the fifteenth / forty-ninth rounds' guide workbook) | the source of both forms |
| 판교 AIDC … 20261130 | the app's 액션 일정 in 요약: 마스터스케줄 with the phases only (rows 1–46, 127 merges) | **요약** |
| 판교 AIDC … FULL 20261127 | the app's 액션 일정 in FULL: 마스터스케줄 (phases and tasks), 단계별업무분장 (32 columns), 업무연결 (19 columns) — the master's three sheets of the schedule, same heads and frozen corners | **FULL** (loads back unchanged) |

Both were written by the app unchanged (ExcelJS's properties, nobody saved them in Excel). Compared cell by cell with what the
app writes now: the same sheets, widths, heights, merges, fonts, fills and frames; only the data differs (the live 판교 has one
task more). So schXlSpec / makeGuideBook stand as they are and are the guide: 요약 / FULL of 액션 일정 in the window of its own
(내보내기 → 엑셀) and in the project's export window give exactly these. Change their look only to the owner's word.

The name of every file of a project's export (schXFileName in 92-export.js; Excel, Word, PPT, and the title of the PDF's print
window — the browser names the PDF after it, so the page lends the frame's title while it prints):

- `<project><space><part>_<yyyymmdd>`: the project's name as the page shows it written without spaces (live: 판교AIDC), the day
  it is downloaded (TODAY).
- one part: 진행 현황 요약 / 사업 개요 / **마스터스케쥴 업무분장** (액션 일정, the owner's spelling and the master workbook's name) /
  외부설비 조달 / 승인게이트 / 근거 및 확약 / 미팅 / 협력업체; several parts: 프로젝트 보고서.
- 요약 / FULL is no longer in the name (the Excel keeps it in `__AIDC_EXPORT`, the report on its cover).
- The A1 PDF of the window of its own is 마스터스케쥴 업무분장 too. The main page's export (AIDC 프로젝트 개발검토 리스트_…) and a
  content panel's own export keep their names.

## Agents a member adds (owner, 2026-12-01, fifty-fourth round: "사이드바 에이전트 아래에 +버튼 달아서 추가할 수 있는 기능")

- Under the sidebar's agents stands a + (`#sb-agent-add`, a 22 px square whose cross starts where the rows' names start; on every
  page, also `?v=1` and a phone). It opens a small window (`.pop.ag-pop`, askAgent in original.html): 이름, 주소, 취소 / 추가.
  Enter in the name goes on to the address, Enter there adds. Refused with a line of red text: no name, a name an agent already
  has, an address that cannot be opened (urlHref + a host with a dot).
- What is added is an item like the three built-in agents: `{id: 'ag_<uuid>', type: 'research', agent: 'user', title, url,
  proj: '', status: 'published'}` (addAgent). It is an ordinary record, so every member's sidebar lists it at once, the Worker
  needed no change and MIN_CLIENT stays 4. `agent` keeps it out of every list of research (isLive), as it does the built-in ones.
- The rows: `#sb-agents-more` after the three built-in rows (which stay in the markup, first), drawn by renderSbAgents from
  renderSbLists — only when the list, a name or an address changed. A row is what the built-in rows are once their links are set:
  the name and the arrow are links to the address in a new tab (`a[data-service-link]`, `a.service-arrow`, one underlined link
  through schSbLinks), the square opens the agent's page here, the number counts its comments (updateBadges). Added agents follow
  in the order they were made.
- Its page is the item's panel: 에이전트 열기, notes, comments, files. Name and address are changed there (수정 · the URL field);
  its 휴지통 takes it out of the sidebar and a restore brings it back (only published agents are listed). There is no separate
  window to edit or remove an agent.
- A phone: the sidebar stays open under the window (86-mobile.js lets the + through).
- tests/schedule-16.cjs has a check for it (brought in step, not run).

## 중요문서 (was 계약서), and one size for a state (owner, 2026-12-01, fifty-fifth round)

"프로젝트페이지에 계약서를 중요문서로 바꿔주고 거기에 맞게 말을 통일해줘. 그리고 상태에 대해서 진행, 완료 이런 분류가 중요도보다
픽토그램, 폰트사이즈가 좀 큰거같거든 액션리스트에 맞는 사이즈로 통일시켜 줘."

- The section of a project page, its type and every word about it read 중요문서: the title and its + (새 중요문서), the column
  문서명 (was 계약서명) and its menu, the search box's label, the two empty lines, the type above a panel's title, the empty title
  of a new one, 설정 › 업데이트's tab, the trash and the searches (all through TYPE_NAME). Only words changed: the records keep
  `type: 'contract'`, and the classes / functions keep their names (schedule/ui/85-contracts.js, `.contract-*`, `pic-contract`).
  Write the type's name only through TYPE_NAME.
- A state drawn by schStIcon (`.sch-st.action-state`) has the action list's measure wherever it stands in a row of a table or
  among a panel's fields (`.tbl .rw`, `.props`): weight 500, the pictogram at .85em, the words 1 px under the row's text
  (14 in a 15 px row). It used to hold only inside 액션 (`#sch-actions`, `.sch-list`, `.sch-props`), so the state of 중요문서 —
  and of any other table or panel outside it — stood at 15 / 600 with a full-size pictogram beside a 14 px 중요도.
  중요도 of a panel is 1 px under the row's text as well (`.sch-on .props .pr .v .pri`), so the two are one size there too.
- Looked at in a browser (the table and the panel of 중요문서, the action list, a research panel); tests not run.

## One name for the Excel and the PDF of 액션 일정, and no cover (owner, 2026-12-02, fifty-sixth round)

"액션일정 엑셀 pdf내보내기 할때 파일제목 통일이 안돼있어, 해주고 표지는 쓸모없으니 빼줘."

- The file's name was one already (schXFileName: "<project> 마스터스케쥴 업무분장_<yyyymmdd>"), but the PDF did not get it: the
  browser names a PDF after a title, the page lent its title for 1.5 seconds only, and the window of its own writes
  "<project> · 액션" there. schPrintFrame (70-export.js) now lends the name for as long as the print window is open: it is given
  back on `afterprint` (of the frame or the page; a browser without the event: when the page is looked at again, at the latest
  after ten minutes), and a redraw that sets the page's own title meanwhile is undone (a MutationObserver on the title).
- Inside the files the project is written one way too: the A1 sheets' titles use `pname(p)` like the Excel's title row and the
  file's name (they used the short name `tag`).
- No cover: a report's PDF that is nothing but 액션 일정 drawn as the A1 sheets starts with the first A1 sheet. Its A4 title lines
  (project, "프로젝트 보고서 · …", the rule) stood alone on a first sheet. With another part beside 액션 일정 they stay — there
  they head the first page of text (`bare` in schExpHtml).
- The print window itself cannot be opened by a test; it is stood in for (window.print noting the titles). The name the browser
  really offers in its 저장 window was not seen here — the owner's browser is the check. tests/schedule-16.cjs was brought in
  step (not run).

## 자료실: 리서치 and the archive's documents as one (owner, 2026-12-10, fifty-seventh round)

"지금 리서치랑 자료실에 있는 문서목록을 합칠거야. 이름은 자료실, 지금 리서치에 있는 것들은 전부 다 기타 탭에 넣어줘. 참고 사이트는
넣지 말고 만들되 카드뉴스랑 리스트형태로 보이게 하는건 그대로 만들어주고 그 외 기본적인 레이아웃은 자료실 처럼 만들어줘." —
the plan was said first and taken as it stood ("그대로 진행"), with one word on the columns 상태 · 구분: "그건 기타 칸에만".

- **The section.** What was the section 리서치 (main page and every project page, `.sec.sec-doc`) is 자료실: title with the number
  of documents, +, 라이브러리, the cards / table switch (`schViewOf('res')`), the search box; below it the archive's kinds as tabs
  with the + above the tab and the tab menu, then the tab's documents as cards (researchGrid) or as the archive's table with its
  column menus and tags; ten rows or whole rows of cards a page (`S.archPage`). schDocSecHtml in schedule/ui/76-archive.js draws it;
  researchSecHtml hands over to it on the combined page. It sits inside `.arch.doc-home`, so the archive's rules (tabs, table,
  tags, a phone) hold as they are. The row of pickers of 리서치 (구분 · 기간 · 담당자 · 첨부) is gone: the column titles filter.
- **What was 리서치 is in 기타** — schDocEtc(): the tab named 기타, else the last tab. schDocList(tab) puts the notes
  (sortResearch: REF first, then fresh ones) before that tab's own documents. **No record was changed for it**: a note is still an
  item of type research without `arch` (freeResearch), so its 구분 (`cats`), its state, its page, the links to it from meetings and
  actions and every helper written for it work as before, and nothing had to be moved in the live database (nothing to undo).
  A note's type line reads "자료실 · 기타" (typeName).
- **기타 alone has two more columns**: 구분 before the title (the note's categories; the title then stands without its `[…]`) and
  상태 after it, each with its menu (`SCH_ARCH.col.cat` / `.st`); the last column is called URL there (a note's own address).
  The other tabs keep 제목 · 담당자 · 기한 · 중요도 · 최종수정일자 · 드롭박스 URL. A search (the section's box, `S.q.research`) looks
  through every tab at once and shows the six columns with the tab named before the title; a tab pressed then clears the search.
- **Adding**: the title's + and the tab's + do one thing (schDocAdd) — in 기타 a new note opens (as 새 리서치 did), in the other
  tabs the archive's small window asks for a title and an address. The archive's own handlers (tabs, tab menu, the window's 추가)
  end in renderArchive -> schArchRender, which now also draws the open page's section again (schDocRefresh).
- **A title**: a note opens its page; a document of the archive opens its site when it has one (the archive's click rule).
- **The archive's own page** (`#page=archive`) is 참고사이트 alone: the site cards with their search, the title with their number.
  The sidebar row, the footer's link, the trail and the page search call it 참고사이트. A document's trail reads
  메인 페이지 / 자료실 / …; the recent list files notes and documents under 자료실 › <tab>.
- **Words**: 리서치 reads 자료실 on the combined page — `RES` in original.html (TYPE_NAME.research, 설정 › 업데이트's tab, which now
  also holds the archive's changes, the linked items of a meeting / an action, the library's title, the searches, the export).
  The `?v=1` page keeps 리서치 and its old section. Left as they were: the editor's menu hint and its template "리서치 메모"
  (editor/ — its suites would have to be run).
- Looked at in a browser: 1920 wide (cards, table, 기타, a search, column menus and tags, both +, pages, a note's page), a project
  page, the page 참고사이트, dark mode, a phone. The older suites were brought in step on the day the owner asked for a
  regression run (the next section).


## The regression run of 2026-12-10 (owner: "회귀검사 한번해봐 같이 맞춰서")

Run on fresh local databases, the suites brought in step on the way. The result that counts — one database, the official order,
nothing else running on the machine: mypage-1, editor-1…7, leave-1, panel-1, schedule-1…16, mobile-1, mobile-records and
schedule-17 last, **29 suites, 1,282 checks, none failed**; then the fourteen single checks (`*-check.cjs`, indent-persistence),
each on a database of its own, all passed; tests/schedule-engine.mjs 22, holiday-labels 4 and indent-browser.mjs passed too.

- **How to run it.** One suite after another on one database (they leave things behind for each other: mypage-1 first — it
  starts without an owner and leaves one —, schedule-17 last). The single checks are written for a database of their own:
  `rm -rf .wrangler/state` before each. Do not run two servers' worth of suites at once and trust a failure: the suites wait
  fixed times, and a loaded machine made leave-1's "another member sees the saved text" fail once. tests/indent-browser.mjs is an
  ES module and does not find a global Playwright through NODE_PATH: it needs `node_modules/playwright` (a link for the time of
  the run is enough; do not commit it).
- **Three defects found, all fixed.** (1) editor/comments.js: a block's comment window was placed before its content was drawn
  and ran off the bottom of the screen for a block near the window's foot — it is placed again once drawn. (2) 88-report.js
  (schRepSyncSharedInput): a shared field of the overview that was emptied mirrored a line break into its linked fields.
  (3) 89-docread.js (schDocApplyTo): since the list writes a place short (schRepShortAddress), the main page's own report read
  back by 개요 업로드 put the short place over the whole address kept in the record, as soon as an overview had been saved once —
  a cell of the list that equals what the list shows now is no change, whatever the record holds; and the project's `area` /
  `it` are written only when the document changed 연면적 / IT LOAD (they were written on every read, also to nothing).
- **What the suites had not followed** (and now do): 자료실 in place of 리서치 and of the archive's two views (schedule-1, 6–11,
  14–16, mobile-1, mobile-records — the tab 기타, the column menus in place of the pickers, 참고사이트 alone on the archive's page,
  125 / 34 for 자료실's tabs and cards against 93 / 34 elsewhere); the block menu's 더보기 (editor-4, 5, 7: `menuPick` opens it
  when an entry is not in the first menu); the comment field as a textarea where Enter sends, the settings that were taken away
  and the question before 초기화 (mypage-1, 85 checks now); the removed team spaces (mobile-records); a day's first row that is a
  milestone (schedule-3 measures a row without the mark — which day is looked at follows today's date).
- **Measure in one step.** Four checks failed now and then because they held an element that had been drawn again meanwhile:
  what is no longer on the page has no size and no computed style (0, ""). Playwright's `locator.evaluate` / `evaluateAll` find
  first and evaluate after — a redraw fits in between. In a check that measures, find the element inside the evaluated function
  (`page.evaluate(sel => document.querySelector(sel)…)`), as mobile-records' inspectTable and schedule-10's chips do now.
- **Left as they are**: tests/ai-layout.cjs, ai-project-browser.cjs, ai-project.test.mjs and ai-original-pdf.cjs test the project
  AI authoring that was retired on 2026-12-02 (ai-project.mjs is gone) and cannot pass; the last one logs in to the live site
  and must not be run from here. They are another session's: the owner decides whether they go.
