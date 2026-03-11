# Draft: Restaurant Menu App

## Requirements (confirmed)
- Restaurant menu creation with photos
- QR code generation for menus (printable)
- Public menu viewing via QR code
- Simple per-menu password protection (not full auth)
- SQLite database with DrizzleORM
- **Multiple menus per restaurant** (CONFIRMED)
- **Extended item fields** (CONFIRMED): name, description, price, photo, category, allergens, dietary tags (vegan, gluten-free), prep time
- **Photo storage**: RustFS - S3-compatible object storage (CONFIRMED)
- **Public viewing**: Anyone with QR can view; password only for editing (CONFIRMED)

## Technical Decisions
- Database: SQLite + DrizzleORM (libsql or better-sqlite3)
- Auth model: Per-menu password (email + password for edit access)
- Stack: TanStack Start + React 19 + Tailwind (existing)
- QR library: `react-qr-code` (client) + `qrcode` (server for printable assets)
- Image optimization: `sharp`
- File uploads: FormData + server functions (POST method)
- **Testing**: No automated tests - agent-executed QA scenarios only
## Research Findings
- **Drizzle setup**: `drizzle-orm` + driver + `drizzle-kit`, schema in `src/db/schema.ts`
- **Server functions**: `createServerFn({ method: 'POST' }).handler()` for uploads
- **QR codes**: `react-qr-code` for display, SVG output for print, include quiet zone/padding
- **RustFS**: S3-compatible, can be self-hosted via Docker on ports 9000/9001
- **Image pipeline**: sharp for resize + WebP conversion before S3 upload

## Confirmed Answers
1. ~~Restaurant entity~~ - **Multi-restaurant SaaS**
2. ~~Edit flow~~ - **Separate admin dashboard**
3. ~~RustFS deployment~~ - **Local Docker**
4. ~~Menu categories~~ - **Predefined global list**
5. ~~Allergens list~~ - **Predefined list**
6. ~~URL pattern~~ - **`/menu/{id}`**
7. ~~Restaurant creation~~ - **Public signup**
8. QR code URL - will use absolute URLs with configurable base URL

## Data Model (Draft)
- **restaurants**: id, name, created_at
- **menus**: id, restaurant_id, name, password_hash, manager_email, created_at
- **menu_items**: id, menu_id, name, description, price_cents, photo_url, category_id, prep_time_minutes
- **menu_item_allergens**: menu_item_id, allergen_id
- **menu_item_dietary_tags**: menu_item_id, dietary_tag_id
- **categories**: id, name, sort_order (predefined)
- **allergens**: id, name, icon (predefined)
- **dietary_tags**: id, name, icon (predefined: vegan, vegetarian, gluten-free, etc.)

## Routes (Draft)
- `/` - Landing page with "Create Restaurant" CTA
- `/restaurant/new` - Create restaurant form
- `/restaurant/{id}` - Restaurant detail (list of menus)
- `/restaurant/{id}/menu/new` - Create new menu
- `/menu/{id}` - Public menu view (QR code links here)
- `/menu/{id}/qr` - QR code display/print page
- `/menu/{id}/admin` - Admin dashboard (password protected)
- `/menu/{id}/admin/items` - Manage menu items
- `/menu/{id}/admin/settings` - Menu settings

## Scope Boundaries
- INCLUDE: Restaurant CRUD, Menu CRUD, menu items with photos, QR generation, S3 photo upload, per-menu password auth
- EXCLUDE: Full user authentication system, user accounts, payment processing, order management, reservations
