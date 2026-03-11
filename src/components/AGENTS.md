# COMPONENTS

Shared UI components used across routes.

## INVENTORY

| Component | File | Role |
|-----------|------|------|
| `Header` | `Header.tsx` | Sticky nav bar — logo chip, nav links, social icons, ThemeToggle |
| `Footer` | `Footer.tsx` | Bottom bar — copyright, social icons |
| `ThemeToggle` | `ThemeToggle.tsx` | 3-way light/dark/auto toggle, persists to localStorage |

## CONVENTIONS

- Default exports only
- No props drilling — components source their own data/state
- `ThemeToggle`: cycles `light → dark → auto → light`; applies `data-theme` attr + `classList` on `<html>` + `colorScheme` style; listens to system preference changes when in `auto` mode
- Nav links use `activeProps={{ className: 'nav-link is-active' }}` — not manual active detection

## ANTI-PATTERNS

- Don't inline theme logic elsewhere — `ThemeToggle` owns it; `THEME_INIT_SCRIPT` in `__root.tsx` handles SSR FOUC
- Don't add page-specific logic here — keep components layout-generic
- Don't hardcode colors — use `var(--sea-ink)`, `var(--surface)`, etc. from `src/styles.css`
