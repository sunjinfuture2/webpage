# Administrator audit log (2026-11-30)

Based on 감사로그_UI_개발명세서.pdf. The existing teamspace feature remains removed.

Implemented: read-only User/Event/Date list; KST presets and custom date range; user and role multiselect; grouped event filter; target, department, result, risk and IP filters; search; 10/20/50/100 rows and stable numbered pagination; detail panel; target navigation; clipboard and request-related activity; current-filter/all CSV, XLSX and JSON exports with optional device fields.

Server: owner/admin-only audit routes; owner-only retention and collection policy; separate indexed SQLite audit_events table; event-time identity snapshot; immutable update trigger; retention-limited cleanup; deterministic migration of existing compact history. Current mutations, comments, account/session, file, page views, AI requests and denied record changes are recorded by server hooks. Existing history cannot provide absent before/after or original identity/IP data and is labeled accordingly. No document bodies or authentication secrets are copied.

The UI exposes only events actually recorded. Unsupported password/MFA, teamspace and external integrations are not simulated. Phase 3 anomaly rules, scheduled backup and external SIEM integration are not implemented. Anonymous failed authentication without a valid employee ID is anonymous. Department is captured only when actually present.

Validation: focused SQLite service checks, actual app with bundled Worker on an isolated native SQLite adapter, browser filter/pagination/detail/member-denial/reload checks, XLSX and JSON download inspection. Full regression suites not run. Local build used the same-version esbuild WASM implementation due to native executable filesystem limitations; CI runs the standard npm build. No production business records used for tests.
