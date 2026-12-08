<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep homepage presentation-only referral samples separate from activity records so updating its table does not alter statistics or chart data.
- Calculate dashboard mock card totals by calibrating the existing dated click activity to one all-time baseline; keep chart records unchanged to isolate card-only adjustments.
- Admin ad creation and management use one browser-only mock store with locally persisted metadata; local media URLs stay session-only to avoid implying uploaded files or changing real marketer ads.
- Admin ad row action menus are non-modal so scrollbar compensation cannot shift the table or separate the sticky header from the fixed sidebar.
- Admin program management uses an isolated in-memory mock dataset and pure filter, statistics, pagination, and status helpers; this keeps trial actions independent of real programs and other pages.
- External marketer list and profiles share a validated browser-local mock store; immutable membership IDs and pure reward/validation helpers keep edits isolated from real accounts.
- Commercial font files live in public/fonts/ and are declared with real @font-face rules in src/styles.css; never reference a font family whose file is not loaded, and keep font-specific weights scoped to the page that asked for them.

- Represent unconfirmed advertising catalog fees, commissions, cities and training modes as null; render a neutral dash and sort unknown commissions last instead of fabricating values.
- Keep page-scoped mock overrides (quick-share and pro-share) separate from the shared ad data; their mock short links are display/copy-only so full-link referral tracking and the other page remain unchanged.
- External marketer authentication is demo-only; demo identities use a separate browser-local marker and dashboard gates must not grant admin access.
- The /protect site-access session (sessionStorage) is separate from the in-memory account session; dashboard sign-out ends only the account session and returns to / so authorised testers keep browsing without re-entering /protect.
- Internal marketer clients, interest assignments, and status history use one validated browser-local mock store so admin and internal-account views stay consistent; external referral ownership remains a separate immutable field during reassignment.
- The interactive internal-team visual preview uses its own immutable dated mock dataset and pure filtering/summary helpers, isolated from the assignment store; Majed's demo and the admin preview share only browser-local status overrides keyed by client ID.
- /admin/interests assignment dropdown uses `INTERNAL_ASSIGNMENT_MARKETERS` (10 IDs, shared with the team preview IDs) while other internal-marketer pages keep `INTERNAL_MARKETERS`; this scopes the list change to that page.
- The leaderboard preview keeps dropdown state independent of its fixed mock rankings, summaries, and pagination so handoff controls cannot change displayed data.
- Login's Google control is a native disabled presentation button with a local opacity override; keep email sign-in independent so frontend handoff cannot initiate OAuth.

- Demo account password verification runs in a server function (`src/lib/demo-auth.server.ts`); the browser only stores the session marker after the server confirms, so the password never ships in client code.
- The project is frontend-only with mock data and no Supabase or backend database; do not reintroduce a Supabase client, so the handoff stays self-contained.

- The shared ad landing registration form validates locally and retains inputs; keep referral metadata in routes, not in submission payloads, so frontend handoff cannot send or persist registrations.

- The `admin` account is verified by a server function (`src/lib/admin-auth.server.ts`) on every host; the 666 code is accepted on /protect only, so the /admin entry has a single admin identity.
- The homepage platform-results chart uses presentation-only constants inside its own component, so the illustration never reads or alters dashboard report data.
