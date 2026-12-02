# CreativeSelf UI guidelines

## Brand corner rule — "Be anything but square"

The brand line is *Be anything but square*, so the UI is never plain-square and never a
plain pill. Every labelled or interactive surface uses the **brand corner**: three soft
corners and a noticeably rounder **bottom-right** corner (about 2x the others).

Corner order in CSS is top-left, top-right, bottom-right, bottom-left.

| Token / utility | Value | Use for |
| --- | --- | --- |
| `rounded-brand-sm` / `var(--radius-brand-sm)` | `12px 12px 24px 12px` | chips, badges, tags, icon buttons |
| `rounded-brand` / `var(--radius-brand)` | `16px 16px 32px 16px` | buttons, inputs, selects, tabs, toggles |
| `rounded-brand-lg` / `var(--radius-brand-lg)` | `24px 24px 64px 24px` | cards, panels, modals, nav bars |

Large hero cards may go bigger (e.g. `28px 28px 80px 28px`) as long as bottom-right stays the largest.

Do:
- Use the utilities above (defined in `app/assets/css/main.css`) for new buttons, chips and cards.
- In inline styles use `borderRadius: 'var(--radius-brand)'` rather than a raw value.

Don't:
- Use `rounded-full` / `borderRadius: '9999px'` on buttons, links styled as buttons, chips, badges, inputs or bars.
- Use equal corners (`rounded-xl`, `rounded-2xl`, …) on cards or buttons.

Exceptions (stay fully round): avatars and profile photos, status dots, radio indicators,
progress tracks, step dots, decorative glows/blobs and circular icon medallions.

## Colour rule — creative, never dark buttons

| Role | Fill | Hover | Text | Use for |
| --- | --- | --- | --- | --- |
| Primary (cyan) | `#1aa8d6` | `#1592bb` | white | every main action button (Select, Book, Publish, Save, Confirm) and selected / active states |
| Secondary | white, `#d9e6ea` border | darker border | `#414153` | the lesser action next to a primary button |
| Accent (raspberry / violet) | `#d6336c` / `#7c4dff` | — | — | stat numbers and small highlights only, never buttons |
| Bright cyan | `#33c4f0` | — | none | text-free accents only: progress bars, chart bars, dots, toggles |

Do:
- Use white text on every filled primary or secondary surface.
- Sidebar identity cards (creative compass, provider studio, content studio, monthly plan) use the blue
  gradient `linear-gradient(150deg, #1a96d4 0%, #2fa3c8 50%, #3aa8b0 100%)` with a `#fff7ae` corner glow,
  white text, a soft text shadow and pale yellow links.
- On pages where those cards are secondary to busy main content (Discover services), use plain white
  cards instead: white fill, soft shadow, dark text, `#007cbe` links, pale `#f2fbfe` inner tiles. `SubscriptionEntitlementHeader` takes `tone="quiet"` for this.

Don't:
- Use near-black (`#1a1a28`) as a button fill, the active state of a chip or tab, or a panel or card background. Summary panels use the light gradient `linear-gradient(120deg, #dff0fa 0%, #e9f6f1 55%, #fff9d9 100%)` with white inner cards and cyan / raspberry / violet (`#7c4dff`) numbers. Dark
  `#1a1a28` is for text only.

## Calendars

Every month grid uses the shared Bookings-calendar look from `app/utils/calendar.ts`:
plain day numbers, the highlighted or chosen day as a solid cyan circle, other marked days as a
pale cyan circle. Build day cells with `calendarDayClass({ selected, marked, muted, struck, pending })`
and weekday headers with `CALENDAR_WEEKDAYS` + `CALENDAR_WEEKDAY_CLASS`. Day circles are an exception to
the brand corner rule (like dots), so they stay fully round.
