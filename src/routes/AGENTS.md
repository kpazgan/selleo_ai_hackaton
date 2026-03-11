# ROUTES

File-based routing via TanStack Router. Every file here becomes a route.

## STRUCTURE

```
routes/
├── __root.tsx   # Global shell (HTML, Head, Header, Footer, devtools)
├── index.tsx    # / (home)
└── about.tsx    # /about
```

## WHERE TO LOOK

| Task | File |
|------|------|
| Add a route | Drop a `.tsx` file here — `routeTree.gen.ts` auto-updates |
| Edit global layout | `__root.tsx` → `RootDocument` function |
| Change `<head>` tags | `__root.tsx` → `Route.head()` |
| Prevent theme FOUC | `__root.tsx` → `THEME_INIT_SCRIPT` inline script |
| Server functions | `createServerFn()` in any route file |
| Route loaders | `loader:` key in `createFileRoute()(...)` |

## CONVENTIONS

- Every file: `export const Route = createFileRoute('/<path>')({ ... })`
- Nested layouts: subdirectory with `__layout.tsx` (TanStack convention)
- Route component is a named internal function, not a default export
- `__root.tsx` uses `shellComponent` (not `component`) — it wraps the entire HTML document

## ANTI-PATTERNS

- No default exports for route components (named internals only)
- Never add layout logic to individual pages — use `__root.tsx` or a layout file
- Never edit `routeTree.gen.ts` — sibling auto-generated file, never touch it
