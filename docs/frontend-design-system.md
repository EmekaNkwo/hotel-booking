# Frontend Design System

The visual system for the staff console ("Lodgeline"). It covers tokens, theming, the shared UI components, and the single status mapping. Read this before building or restyling a screen. Architecture (Stores, API services, routing, interceptors) is described in `frontend-architecture.md` and is unchanged by this system.

Ground rules every screen follows:

- **The backend is authoritative.** A status shown anywhere is the server's value. The mapping adds a colour, an icon and a readable label; it never derives or predicts a status.
- **No invented data.** Show only fields the API returns. Where a pattern would want imagery (room photos, avatars), use initials, an icon well, or nothing.
- **Status is never colour alone.** Every status carries an icon and text.

## Files

```
src/styles.scss                     mat.theme() + system-role overrides
src/styles/_theme-colors.scss       generated M3 tonal palettes (ng g @angular/material:theme-color)
src/styles/_tokens.scss             app CSS custom properties (--app-*)
src/styles/_material-overrides.scss Material component token overrides (M3 override API)
src/styles/_base.scss               icon font, focus, motion, layout utilities
src/app/shared/ui/                  shared components (below)
```

## Tokens

Colour, from `_tokens.scss`. Material's own `--mat-sys-*` roles are generated from the same blue and pinned in `styles.scss`.

| Token | Value | Use |
|---|---|---|
| `--app-primary` | `#1D4ED8` | primary buttons, active nav, links, selection |
| `--app-primary-tint` | `#EEF3FF` | icon wells, selected backgrounds |
| `--app-canvas` | `#F5F7FB` | app background |
| `--app-surface` | `#FFFFFF` | cards, tables, bars |
| `--app-border` | `#E5E9F2` | hairlines |
| `--app-text` / `-secondary` / `-muted` | `#0F172A` / `#475569` / `#5B6B80` | headings·body / secondary / metadata |
| `--app-success` (+ `-tint`, `-border`) | `#15803D` | positive states |
| `--app-warning` (+ …) | `#A14A06` | attention, 409 conflicts |
| `--app-danger` (+ …) | `#B91C1C` | errors, destructive, blocked |
| `--app-info` / `--app-neutral` (+ …) | `#1D4ED8` / `#475569` | in-flight / inert states |

Measured WCAG contrast (all AA, 4.5:1+ for normal text):

| Pair | Ratio |
|---|---|
| text on white / canvas | 17.85 / 16.65 |
| secondary on white / canvas | 7.58 / 7.07 |
| muted on white / canvas | 5.44 / 5.07 |
| white on primary (buttons) | 6.70 |
| primary on white / tint | 6.70 / 6.03 |
| success on white / tint | 5.02 / 4.76 |
| warning on white / tint | 6.00 / 5.63 |
| danger on white / tint | 6.47 / 5.87 |
| neutral on tint | 6.87 |
| snackbar text / action on navy | 17.85 / 10.50 |

`--app-warning-accent` (`#E49B2D`) is for decorative bars only, never text.

Shape, spacing and motion:

- Radius: `--app-radius-sm` 8px (inputs, buttons), `--app-radius-md` 12px (cards), `--app-radius-pill` (chips, badges).
- Spacing scale (4/8): `--app-space-1` … `--app-space-10` = 4, 8, 12, 16, 20, 24, 32, 40px.
- Shadows: `--app-shadow-sm|md|lg`. Soft and low; cards use `sm`, raised bars use `md`.
- Motion: `--app-duration` 160ms, `--app-ease`. `prefers-reduced-motion` turns off transitions and animations globally.

**Typography.** Inter at weights 400/500/600/700 (Google Fonts, `display=swap`) through M3 typography tokens. Page titles are headline-small/700, card titles are title-medium/600, metadata is body-small in muted colour. Dates, counts, IDs and amounts use tabular numerals (`.tabular`, and all table cells).

**Icons.** Material Symbols Rounded, one style throughout. MatIcon's default `material-icons` class is aliased to the Symbols font in `_base.scss`, so no icon registry code sits in the initial bundle. Always write `<mat-icon fontIcon="name" />` rather than ligature text: the name then never leaks into an element's text content, which tests and screen readers both rely on. Decorative icons get `aria-hidden="true"`.

**Theme.** Light only. A dark theme was deliberately not shipped, because it would need every screen, table, chip and dialog re-verified in both themes.

## Layout utilities (`_base.scss`)

| Class | Purpose |
|---|---|
| `.page` | page column, 24px gap, max width 1280px |
| `.card` `.card-header` `.card-body` `.card-link` | white card with header row and "View all" style link |
| `.detail-layout` | main column + 340px summary/action column; stacks below 1024px |
| `.filter-layout` | 260px filter sidebar + results; stacks below 1024px |
| `.table-card` | wraps a `mat-table`; the card scrolls (both axes) so tables never widen the page; sticky header |
| `.only-wide` / `.only-narrow` | table on ≥768px, `.card-list` on phones |
| `.card-list` `.card-list-item` | phone card list replacing a table |
| `.facts` (`--compact`) | key/value `<dl>` |
| `.actions-panel` | full-width stacked command buttons in an action card |
| `.status-filter` `.status-option` | status pills that apply a server-side filter immediately |
| `.snapshot` | raw backend JSON, shown verbatim |
| `.center-panel` | centred notice (tenant gate, tenant switching) |
| `.row-link`, `.num`, `.strong`, `.text-secondary`, `.text-muted`, `.visually-hidden` | small helpers |

## Shared components (`src/app/shared/ui/`)

| Component | Use |
|---|---|
| `app-page-header` | every screen: optional back **link**, the page's single `<h1>`, context line, `[titleExtra]` (status chip), `[actions]` |
| `app-status-chip` | pill with tinted background, icon and label from the status mapping; raw backend value on `data-status`; `size="lg"` for headers |
| `app-icon-well` | tinted square with a Material Symbol, sizes `sm|md|lg|xl`, tones `primary|success|warning|danger|neutral` |
| `app-search-bar` + `app-search-segment` | segmented search bar: each segment is an icon well plus a `mat-form-field` (`appearance="fill" floatLabel="always" subscriptSizing="dynamic"`); submit is projected via `[searchSubmit]`; collapses by container width |
| `app-filter-panel` | filter sidebar: "Filters" header with active count, "Clear all", projected fields, full-width **Apply** submit. Place inside the filter `<form>`. Collapses behind a disclosure below 1024px |
| `app-pagination` | prev/next square buttons around the current page; driven only by the backend's `next`/`previous` (no page count is computed client-side, by design) |
| `app-skeleton` | `table | cards | tiles` loading placeholders with a visually hidden "Loading …" status |
| `app-empty-state` | icon well, title, explanation, projected next action |
| `app-alert` | inline alert, tones `error | warning | info | success`; errors use `role="alert"`, info uses `role="status"` |
| `app-action-error` | failed-command pattern (below) |
| `app-lifecycle-steps` | horizontal stepper positioned only by the current backend status; off-path statuses render as "Lifecycle ended: …" |
| `app-brand-mark` | original Lodgeline mark + wordmark |
| `money` pipe | minor units → currency display (display only) |
| `ToastService` | `success` / `info` / `error` snackbars. Success text quotes what the server returned (e.g. "REF is now awaiting payment.") |

Feature badges (`app-room-status-badge`, `app-housekeeping-status-badge`, `app-notification-status-badge`) are thin typed wrappers over `app-status-chip`.

### State patterns

- **Loading:** use `app-skeleton` where the layout is known, and a spinner inside the button for command actions. No full-page spinners.
- **Empty:** use `app-empty-state` with a relevant action.
- **Error:** use `app-alert` with the backend's `ApiError.message`, never a generic replacement.
- **Conflict (409):** use `app-action-error`, which renders an amber alert titled "Conflicts with the current state", the backend's message, and **Reload latest**. Reload re-fetches from the server; it never resubmits and never generates a new idempotency key.
- **Session expired:** on a 401 the interceptor redirects to `/login` and passes navigation state (`sessionExpired`), and the login screen explains why.

## Status mapping

Single source: `src/app/shared/ui/status/status-presentation.ts`. Unknown values fall back to a neutral tone with the raw value humanized. Unit tests cover every backend enum value.

| Domain | Value → label · tone · icon |
|---|---|
| Reservation | draft · neutral · edit_note — held · info · lock_clock — awaiting_payment · warning · hourglass_top — converted · success · check_circle — expired · neutral · timer_off — cancelled · danger · cancel |
| Booking / line | inquiry · neutral — quote · neutral — pending_payment · warning — confirmed · success — checked_in · info · login — in_house · info · hotel — checked_out · neutral · logout — completed · success · task_alt — cancelled · danger — no_show · danger · person_off — early_departure · warning · schedule |
| Room | vacant_clean · success — inspected · success · verified — vacant_dirty · warning · mop — occupied_dirty · warning — occupied_clean · info · person — cleaning · info · cleaning_services — out_of_service · danger · build — out_of_order · danger · block |
| Housekeeping | planned · neutral — assigned · neutral — in_progress · info — quality_check · warning · fact_check — verified · success — defect · danger · report |
| Notification | pending · neutral · schedule — delivering · info · send — delivered · success · mark_email_read — failed · warning · sync_problem — dead_lettered · danger · report |
| Guest / property / room type | active · success — merged / closed / deactivated / retired · neutral |

To add a status, add one entry to the map (with its backend source in a comment) and extend `status-presentation.spec.ts`.

## Responsive and accessibility rules

- Desktop-first, with first-class tablet support. Below 1024px the side rail becomes an overlay drawer, and detail and filter layouts stack.
- Tables become card lists below 768px; any table that remains scrolls inside its card and never overflows the page. A scroll region with no focusable content gets `tabindex="0" role="region" aria-label`.
- Touch targets are at least 44px on coarse pointers. Housekeeping actions are 56px-tall full-width buttons.
- Each page has one `<h1>` (from `app-page-header`) and logical heading order beneath it.
- Every icon-only control has an accessible name.
- A visible 2px primary focus ring is applied on `:focus-visible` everywhere.
- Async results use `aria-live="polite"` regions; errors and conflicts use `role="alert"`.
- Verified with axe-core (WCAG 2.0/2.1/2.2 A+AA tags) across the main screens at 1440px and 390px: 0 violations.

## Performance notes

- `ToastService` loads `MatSnackBar` on first use. A static import from the root error interceptor had put about 150 kB of Material/CDK into the initial bundle.
- Initial bundle (production build): 498.96 kB raw / 127.11 kB transfer before the redesign, 342.62 kB / 93.69 kB after; global CSS grew from 8.17 kB to 22.09 kB raw (3.94 kB transfer). Features remain separate lazy chunks, and the snack-bar is its own chunk.
- Dashboard panels are not `@defer`-ed: they add no heavy dependencies, and every panel's data already arrives from one `loadAll()`.
