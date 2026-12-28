# AIbrief · Frontend review

Review date 2026-12-21, Riyadh. Branch `design/glass-review-20261221`. Production is unchanged. The product brief, style references, exceptions and earlier decisions are consolidated in [DESIGN.md](DESIGN.md#2026-12-21--editorial-workspace-and-glass-v3-review). The isolated branch uses the existing static runtime and the public snapshot files from `1a6ab2fffd06673584c580a1fa3a48e44d608931`.


## 2026-12-26 · واجهة الرياض

تستخدم واجهة الرياض بيانات الرصد نفسها. تظهر صورة المكتب كغلاف تحريري، وتبقى صورة الرياض بجوار شعار إحاطة. تعتمد الأعداد على دالة المطابقة الحالية. لا تُنسخ أرقام المعاينة أو تاريخها إلى الواجهة. يحفظ الموقع اختيار المظهر ويبدأ بالداكن للزائر الجديد. تبقى القائمة الجانبية وقائمة الصفحات ورصد إكس متاحة من أسفل الشاشة.


## 2026-12-25 · React Liquid Glass

تعمل الواجهة داخل الصفحات الثابتة. لبناء ملفات العرض محليًا شغّل `cd ui && npm ci && npm run typecheck && npm run build`. أدرج ملفات `web/assets/ihata-glass.*` مع المصدر لأن المضيف يقدّم مجلد الويب مباشرة. يحمّل مدخل React الأنماط مرة واحدة، وتستخدم القائمة داخل Shadow DOM الملف نفسه. أبقِ القالب والصفحة الرئيسية متزامنين عند تحديث الأصول.

## Source material

| Handoff | SHA-256 |
| --- | --- |
| AibriefAI-Design-System.zip | 1a9ac902f9cf7af53b04225ba48dc17ca59f5376576dfc4ef032eb7ef2e88696 |
| AibriefAI-Design-v2(1).zip | 03a2d10439e0355ebd9fd0f4227690cd24ef7381e64956a7cb446c2a8b1f3614 |
| AibriefAI-Design-v3-Glass.zip | 73bd96bce341af3fbecd6a3ae3408396d918e5b03c337b543be670cd7052958a |

## Runtime contract

- `/`, `/brief.html` and `/landing-template.html` share the command center. The workflow still generates both page copies from the template. The feed merges signals, breaking alerts and world stories through the existing evidence policy. Chart bins count unique dated records across the previous 24 rolling hours. The last bin covers the most recent hour. Unknown timestamps do not enter counts. Topic counts overlap.
- `/board/` shows operational tasks, calendar and `#timeline`. Following requires account identity and public post checks. A reader requiring authentication displays that condition separately from the X100 list. This PR does not renew sessions.
- `/system/` reads public health, digest, alerts and world summaries. Each row exposes date and status. Counts overlap. Missing values display a dash. `/about/` and `/404.html` offer Arabic and English. Use `?lang=en` or `?lang=ar`. Public source text may remain in its published language.
- `/health/`, JSON endpoints, agents, schedules, provider routing, social publishing, authentication, privacy checks and security policy remain unchanged. No client keys or new paid services.
- The main feed emits `aibrief:feed` with only `detail.status` on transitions. States are loading, ready, partial, saved, stale, empty and error. Retry fetches without reloading. Existing periodic, visibility and network recovery remain. Cached records retain their source timestamps and cannot independently trigger an action.

## Reproduce

Use Python 3, Node, Playwright and a compatible local Chromium. Run from the repository root. Supply CHROME_PATH when using a system browser. No production credentials are needed.

```bash
set -eu
python3 -m unittest discover -s tests
node --test tests/test_command_center.cjs
node tests/test_evidence_ui.cjs
cmp web/index.html web/brief.html
cmp web/index.html web/landing-template.html
python3 -m http.server 8894 --bind 127.0.0.1 -d web >/dev/null 2>&1 &
server=$!
trap 'kill "$server"' EXIT
export TEST_URL=http://127.0.0.1:8894/
sleep 1
for test in design-review feed-continuity page-drop ticker board system-page world-topics
do
  node "tests/$test.cjs"
done
```

## Review record

Regression tests first detected a hidden navigation rail, absent operational metrics and a three-cell band instead of five. Updated earlier copy and route assertions to cover the approved replacement, and retained the evidence and no-data checks. Browser QA covered desktop and narrow views, language switching, saved data, cold failure, empty feeds, stale output, recovery, search, theme and navigation. The initial accessibility scan flagged low contrast in the dark inspector and redundant brand labels. Rechecked after correction. Automated inspection is not a WCAG certification or a physical-device test.

Keep the PR in review until owner approval. For rollback before integration, close the PR. After integration revert the UI merge alone, retaining subsequent feed snapshots.

## 2026-12-21 · Navigation regression review

Branch fix/navigation-qa-20261221 builds on the merged glass review at d8f6411. No pipeline, authentication or evidence changes. Check the served web directory with TEST_URL ending in / and CHROME_PATH pointing to Chromium, then run node tests/navigation-qa.cjs. The suite exercises Arabic and English at 390 and 1440 CSS pixels. Counts and coverage reflect the loaded snapshot. External publisher availability and live X authorization are outside this test.

## 2026-12-21 · Digest continuity and menu audit

The published signals snapshot at 01:40:20 UTC contained ten failed batch events and no eligible digest items. The separate Following feed reported reauth. The archive was derived from the seven matching public records at 0b31973 using aibrief.x100.archive. Only a nonempty matching digest replaces it. Live reader recovery requires a successful collection. Browser recovery was tested with controlled responses.

Local preview using the published feeds, 390 and 1440 CSS pixels, Arabic and English. The six menu destinations returned the briefing (329), Digest (7 archived on Dec 20), Timeline (sign-in needed), Tasks (4), System (feed status), and About (methodology). The X source filter returned 58. Counts below overlap across filters and change as feeds refresh.

| Sidebar topic | Results |
| --- | ---: |
| AINews | 119 |
| Research | 13 |
| ArabicOCR | 22 |
| ArabicLocal | 42 |
| Cybersecurity | 34 |
| AIVoices | 21 |
| EW | 18 |
| CryptoIncidents | 13 |
| AITrending | 16 |
| AIReleases | 21 |
| AIIssues | 21 |
| E2EE | 3 |
| Signal | 17 |
| Messaging | 18 |
| Banking | 18 |
| Quantum | 18 |
| Critical | 19 |
| AI & Agents | 178 |
| Infrastructure | 19 |
| Physical AI | 3 |
| Computer Vision | 5 |
| Drones | 3 |

## 2026-12-21 · Home timeline correction

The board now reads only home_timeline_ar with source for-you. Keep the session identity gate, public oEmbed confirmation, 48-hour window, redaction checks and three summary attempts per collection. Skip @1aibrief at collection and rendering. Eligibility no longer depends on topic keywords. The public website presents a sample sorted by publication time. The authenticated home feed and credentials are never exported. The reader reported reauth at the last inspection. Synthetic fixtures validate rendering, not a live session.

## 2026-12-21 Riyadh · Agent incidents

Two seven-day public news queries in aibrief/world.py cover English and Arabic agent goal drift and permission violations. Use the existing AIIssues topic. Preserve source dates and unverified status. No authenticated X session required. No UI, schedule or delivery changes. Regression coverage in tests/test_world.py. Replay of eight relevant headlines from df3d7ad4 moved two from AINews to AIIssues. Check feed health on the next scheduled collection after merge.

Reference [OpenAI incident report, 20 December](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/).

## 2026-12-21 Riyadh · Navigation glass

Shared navigation lives in web/assets/rail.js. Digest-only text handling lives in web/assets/command-center.js. Seven HTML entry points reference the new script versions. Tested both languages on phone and desktop with local snapshots. No collector, account or delivery changes. Check production asset versions after approval.

## FQ21 · 2026-12-21 Riyadh

The public reader, digest, guide, system and board share web/assets/fq.css and the owner's version 2 assets in web/assets/fq/. Presentation code is in web/assets/command-center.js. Retain the live Render data paths, including the real X reader status. No import from the example app's data.js or status.json. No new API, server, scheduled job or account permission. The local preview uses existing feed snapshots. Run tests/fq.cjs using TEST_URL and CHROME_PATH alongside navigation-qa, page-drop, design-review, ticker, board, system-page and digest-recovery. Verify counts with an identical snapshot. Revert this UI change as one commit if necessary.

## 2026-12-24 — PR 17 reader update

The reader loads liquid.js before command-center.js. Both the search field and topic actions reuse existing filters. The ticker remains under the header. The visual assets come from the three owner uploads. The city image follows the selected theme.

The X drawer reads existing public snapshots. It derives post time from status IDs, filters to the last 24 hours and groups similar headlines. Ranking combines age, existing relevance and distinct authors. It can miss paraphrases or group distinct stories. It measures neither platform-wide growth nor future popularity. Refresh reuses the reader loader. Collection delays remain visible. No new X credentials, API requests or data jobs.

Review on the branch with the web directory served at TEST_URL. Run tests/liquid.cjs, tests/brand.cjs and tests/ticker.cjs with Playwright and CHROME_PATH. Check both directions, focus, Escape, touch, motion settings, media, pause and resume. X grouping uses controlled test responses. Production rollout is separate.

## 2026-12-24 — Neutral theme review

PR 17 replaces the decorative image slots with text. Subject grouping preserves the existing spotlight selection without loading covers. The headline preview omits a leading siren emoji and ends at the first decorative divider, leaving the source record and evidence view intact. The owner photographs remain on the About link in monochrome. Shared theme tokens in fq.css also reach the navigation shadow root. Run tests/editorial.cjs with the reader server, TEST_URL and CHROME_PATH. It checks both themes at 390 and 1440 pixels, menu contrast, overflow and removal of generic artwork. No feed settings, data or collection code changed.

## 2026-12-24 — Riyadh and Miami identity

The active theme is the Riyadh and Miami revision in DESIGN.md. The reader reuses the skyline from identity.webp in the wide header and displays day.webp and night.webp in color according to the selected theme. The mobile header keeps the wordmark. The editorial browser test checks computed foreground and background, both photographs, navigation contrast and overflow at 390 and 1440px. All seven HTML entry points use the revised fq.css URL. No data, source settings, ranking, publishing or deployment changes.

## 2026-12-24 — Glass reader restoration

PR 17 uses the reader and liquid styles from 8b2ac1a, with the Riyadh skyline retained on wide headers and added to the menu. The city link uses the owner's Miami photos according to theme. The full identity is on About. The four source files selected for restoration were verified against their earlier SHA-256 checksums. No pipeline, feed configuration, ranking, workflow or deployment changes. tests/editorial.cjs checks cover decoding, the glass surface, city assets and responsive branding. tests/page-drop.cjs checks the layered glass sidebar.

## 2026-12-25 — Platform privacy coverage

The world collector adds four public Google News RSS searches in English and Arabic for moderation of private communications, platform reports to authorities, and location data use by apps. Snapchat and Pokémon Go are examples, not a blanket keyword subscription. Generic app headlines need a location signal. Relevant reporting is discoverable under Messaging. Explicit AI incidents are also routed to AIIssues when no more specific topic takes precedence. Topic matching never establishes whether a report was submitted by a person, an automated system, or a platform employee.

Keep the existing seven-day publication window, source restrictions, deduplication, limits, schedule and unverified status. Publication date does not establish incident date. Check original records and distinguish platform notices, police statements and commentary before presenting a mechanism as confirmed. Do not ingest private messages. Regression tests use synthetic headlines and fixture dates. Production collection depends on the existing world-news workflow.

## 2026-12-25 — Responsive masthead

The Riyadh skyline appears beside the bilingual name above search without opening the drawer. The reader, digest and landing template reference the same version of fq.css. tests/editorial.cjs checks the visible skyline on mobile and desktop. Manual browser checks include 320, 390, 620, 621, 768, 1111 and 1440 CSS pixels in both languages. No collection, data or ranking changes.

## 2026-12-25 — Header palette

Owner requested coordinated ticker ends and upper navigation. Shared palette tokens reach the menu shadow root. Updated asset versions across seven templates. No changes to feeds, collection, imagery or ranking. Editorial tests cover computed colors in both themes. Local ticker, liquid navigation, branding, page drop, design review and evidence UI checks passed. Release pending.

## 2026-12-25 — Sidebar and editorial scope

The drawer uses the reader's own story controls and illustrations. Clear glass and focus mode last for the page session. Editorial scope is independent of evidence status. AIbriefEvidence.inScope screens Arabic and English story text and nested quotations for Saudi political allegations and conflict terms before display, including cached reader feeds, digest and board timeline. The rule is conservative and lexicon-based. It may exclude neutral material or miss indirect references. It does not modify source JSON, collectors, external posting or historic exports. Review scope changes with both inclusion and exclusion fixtures.

## 2026-12-25 — Combined edition

The owner approved publishing the editorial reader, monitoring desk and glass sidebar together. Keep the topic drawer and editorial scope from PR 19. Use tests/edition.cjs to verify reader geometry, ticker background, night mode and monitoring contrast at 390 and 1440 pixels. No data collection or scheduling changes.

## 2026-12-25 — Homepage color review

Only web/index.html imports the color overrides. No changes to shared styles, scripts, feeds, or the other pages. Compared 36 element bounds per viewport, language and theme with the stylesheet disabled and enabled. All eight combinations matched at 390 and 1440 pixels.

## 2026-12-25 — City navigation and news preview

All seven templates share rail.js. Non-reader pages hand off search and saved stories to the reader. Desktop preview uses only filtered state, escaped full available report text and existing validated source links. Hover never fetches an external article. If only an excerpt is available, the original remains accessible via Open source. Click/touch opens the detail dialog. Browser checks cover archive, timeline, routing, long text, pointer transfer, scrolling and dismissal. No feed, scheduler or collector changes.

## Home briefing · 2026-12-26
Production uses the existing eligible feed and source links. Rotate the lead every ten seconds when idle. Keep the ticker independent. Some sources only provide a headline and category. The eight generated illustrations are thematic and do not document the events. No preview fixtures or feed files are deployed by this change.

## 2026-12-27 · Production magazine
The three landing files share the magazine shell. Source design 007922a2a472127237c7e5dc8e2c8b7d617a2e56. The home page reuses the command center feed validation, cache and evidence policy. Article URLs identify bookmarks. Production system, timeline, and about links go to their existing routes. The previous reader is available at /reader.html. Legacy topic and digest query links select that reader. The magazine uses the production assets under /assets/briefing and /assets/fq. No demo stories or preview credentials are needed.
Run node tests/magazine.cjs and node tests/test_evidence_ui.cjs from the repository root. Serve web and set TEST_URL and CHROME_PATH for python tests/magazine-browser.py. The browser test expects the December feed mix with GitHub and five or more records.

## 2026-12-28 · Design review
Run from the repository root with Node 22. The site has no runtime dependency on Impeccable.

```sh
npm ci --prefix tools/impeccable --ignore-scripts
node tools/impeccable/check.cjs install
node tools/impeccable/check.cjs all
node tools/impeccable/check.cjs
```

The optional install command downloads the upstream Codex project bundle without hooks.
The detector is locked separately to 4.13.21. The full site report is informational.
The magazine check fails on new rule types, count increases per rule or scanner failure.
Counts do not identify substitutions within a rule. Inspect the output during review.
The browser suite needs a published multi-story snapshot and Chrome.
