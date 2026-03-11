# Restaurant Menu App with QR Codes

## TL;DR

> **Quick Summary**: Multi-restaurant SaaS where restaurants create menus with photos, generate printable QR codes, and customers view menus publicly. Edit access via per-menu password.
>
> **Deliverables**:
> - Restaurant CRUD with public signup
> - Menu CRUD with multiple menus per restaurant
> - Menu items with photos, allergens, dietary tags
> - QR code generation (printable)
> - RustFS (S3) image storage via Docker
> - Admin dashboard for menu management
>
> **Estimated Effort**: Large
> **Parallel Execution**: YES - 4 waves
> **Critical Path**: DB Schema → Server Functions → Routes → UI

---

## Context

### Original Request
Build a restaurant menu app: restaurants create menus with photos, generate QR codes to print, customers scan to view. Simple per-menu password for editing (no full auth). SQLite + DrizzleORM.

### Interview Summary
**Key Decisions**:
- Multi-restaurant SaaS (public signup)
- Multiple menus per restaurant
- Extended item fields: name, description, price, photo, category, allergens, dietary tags, prep time
- RustFS (S3-compatible) for image storage - local Docker
- QR codes: react-qr-code, printable SVG
- Public viewing, password only for editing
- Separate admin dashboard
- Predefined global categories and allergens
- URL pattern: /menu/{id}
- No automated tests

### Tech Stack
- TanStack Start + React 19 + Tailwind CSS v4
- SQLite + DrizzleORM (better-sqlite3)
- RustFS (S3) via Docker
- react-qr-code + qrcode (server)
- sharp for image optimization
- Server functions via createServerFn

---

## Work Objectives

### Core Objective
Build a functional multi-restaurant menu app with QR code generation and S3 image storage.

### Concrete Deliverables
- Database schema with Drizzle
- RustFS Docker setup
- Restaurant CRUD routes
- Menu CRUD routes
- Menu items with photo upload
- QR code generation and display
- Admin dashboard with password auth
- Public menu viewing

### Definition of Done
- [ ] Can create a restaurant
- [ ] Can create menus under a restaurant
- [ ] Can add menu items with photos
- [ ] Can generate and print QR codes
- [ ] Public can view menus via QR
- [ ] Admin can edit with password

### Must Have
- Restaurant creation (public)
- Menu creation with password
- Menu items with photo upload
- QR code generation
- Public menu viewing
- Admin dashboard with password gate

### Must NOT Have (Guardrails)
- No full user authentication system
- No user accounts/registration
- No payment processing
- No order management
- No reservations
- No @ts-ignore or as any
- No hardcoded colors (use CSS tokens)

---

## Verification Strategy

### Test Decision
- **Infrastructure exists**: YES (Vitest configured)
- **Automated tests**: NO (user choice)
- **Framework**: N/A
- **Agent-Executed QA**: YES - every task has QA scenarios

### QA Policy
Every task includes agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **Frontend/UI**: Playwright - navigate, interact, assert DOM, screenshot
- **API/Backend**: Bash (curl) - send requests, assert status + response

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Foundation - 6 tasks parallel):
├── Task 1: Drizzle + SQLite setup [quick]
├── Task 2: Database schema [quick]
├── Task 3: RustFS Docker setup [quick]
├── Task 4: S3 client module [quick]
├── Task 5: Image upload server function [unspecified-high]
└── Task 6: Seed data (categories, allergens, dietary tags) [quick]

Wave 2 (Core Server Functions - 5 tasks parallel):
├── Task 7: Restaurant server functions [unspecified-high]
├── Task 8: Menu server functions [unspecified-high]
├── Task 9: Menu item server functions [unspecified-high]
├── Task 10: QR code server function [quick]
└── Task 11: Auth middleware (password check) [unspecified-high]

Wave 3 (Routes & UI - 7 tasks parallel):
├── Task 12: Landing page (/) [visual-engineering]
├── Task 13: Restaurant routes (new, detail) [visual-engineering]
├── Task 14: Menu public view (/menu/{id}) [visual-engineering]
├── Task 15: QR code page (/menu/{id}/qr) [visual-engineering]
├── Task 16: Admin dashboard (/menu/{id}/admin) [visual-engineering]
├── Task 17: Menu item management UI [visual-engineering]
└── Task 18: Photo upload component [visual-engineering]

Wave 4 (Integration & Polish - 3 tasks):
├── Task 19: End-to-end flow verification [deep]
├── Task 20: UI polish & responsive design [visual-engineering]
└── Task 21: Docker compose for full stack [quick]
```

### Dependency Matrix

- **1-6**: — — 7-11, 12-18
- **7**: 1, 2 — 13
- **8**: 1, 2 — 14, 16
- **9**: 1, 2, 5 — 17
- **10**: 8 — 15
- **11**: 2 — 16
- **12-18**: 7-11 — 19
- **19**: 12-18 — 20, 21

---

## TODOs

- [ ] 1. **Drizzle + SQLite Setup**

  **What to do**:
  - Install drizzle-orm, better-sqlite3, drizzle-kit
  - Create `src/db/index.ts` with drizzle instance
  - Add drizzle.config.ts
  - Add npm scripts for db:generate, db:migrate, db:push

  **Must NOT do**:
  - Don't use libsql (use better-sqlite3 for simplicity)
  - Don't skip foreign key constraints

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: [`using-drizzle-queries`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2-6)
  - **Blocks**: Tasks 7-11
  - **Blocked By**: None

  **References**:
  - `src/router.tsx` - Pattern for module exports
  - `vite.config.ts` - Plugin pattern to follow

  **Acceptance Criteria**:
  - [ ] drizzle-orm, better-sqlite3, drizzle-kit installed
  - [ ] src/db/index.ts exports db instance
  - [ ] drizzle.config.ts exists
  - [ ] bun run db:push works

  **QA Scenarios**:
  ```
  Scenario: DB connection works
    Tool: Bash
    Steps:
      1. Run `bun run db:push`
    Expected Result: Command succeeds, no errors
    Evidence: .sisyphus/evidence/task-01-db-setup.txt
  ```

- [ ] 2. **Database Schema**

  **What to do**:
  - Create `src/db/schema.ts` with all tables:
    - restaurants (id, name, created_at)
    - menus (id, restaurant_id, name, password_hash, manager_email, created_at)
    - menu_items (id, menu_id, name, description, price_cents, photo_url, category_id, prep_time_minutes)
    - categories (id, name, sort_order)
    - allergens (id, name, icon)
    - dietary_tags (id, name, icon)
    - menu_item_allergens (junction table)
    - menu_item_dietary_tags (junction table)
  - Define relations using drizzle-orm relations

  **Must NOT do**:
  - Don't use any type
  - Don't forget foreign key constraints

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: [`using-drizzle-queries`, `zod`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 3-6)
  - **Blocks**: Tasks 7-11
  - **Blocked By**: None

  **References**:
  - Drizzle docs: https://orm.drizzle.team/docs/sql-schema-declaration

  **Acceptance Criteria**:
  - [ ] All 8 tables defined
  - [ ] Foreign keys configured
  - [ ] Relations defined
  - [ ] TypeScript compiles

  **QA Scenarios**:
  ```
  Scenario: Schema compiles
    Tool: Bash
    Steps:
      1. Run `bun run tsc --noEmit`
    Expected Result: No errors
    Evidence: .sisyphus/evidence/task-02-schema.txt
  ```

- [ ] 3. **RustFS Docker Setup**

  **What to do**:
  - Create `docker-compose.yml` with RustFS service
  - Configure ports 9000 (API) and 9001 (console)
  - Set up data and logs volumes
  - Create `.env.example` with S3 credentials
  - Document default credentials (rustfsadmin/rustfsadmin)

  **Must NOT do**:
  - Don't commit actual credentials
  - Don't use privileged ports

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-2, 4-6)
  - **Blocks**: Task 4, 5
  - **Blocked By**: None

  **References**:
  - RustFS docs: https://docs.rustfs.com

  **Acceptance Criteria**:
  - [ ] docker-compose.yml exists
  - [ ] docker compose up -d works
  - [ ] Console accessible at localhost:9001
  - [ ] .env.example has S3 vars

  **QA Scenarios**:
  ```
  Scenario: RustFS starts
    Tool: Bash
    Steps:
      1. Run `docker compose up -d`
      2. Run `curl localhost:9000`
    Expected Result: RustFS responds
    Evidence: .sisyphus/evidence/task-03-rustfs.txt
  ```

- [ ] 4. **S3 Client Module**

  **What to do**:
  - Install @aws-sdk/client-s3
  - Create `src/lib/s3.ts` with S3 client configured for RustFS
  - Create bucket if not exists (menu-photos)
  - Export upload, delete, getSignedUrl helpers

  **Must NOT do**:
  - Don't expose S3 credentials to client
  - Don't use VITE_ prefix for S3 secrets

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-3, 5-6)
  - **Blocks**: Task 5
  - **Blocked By**: Task 3

  **References**:
  - AWS SDK v3 docs for S3

  **Acceptance Criteria**:
  - [ ] @aws-sdk/client-s3 installed
  - [ ] src/lib/s3.ts exports client
  - [ ] uploadPhoto function works
  - [ ] Bucket created

  **QA Scenarios**:
  ```
  Scenario: S3 upload works
    Tool: Bash
    Steps:
      1. Start RustFS (docker compose up -d)
      2. Test upload via Node script
    Expected Result: File uploaded to bucket
    Evidence: .sisyphus/evidence/task-04-s3.txt
  ```

- [ ] 5. **Image Upload Server Function**

  **What to do**:
  - Install sharp
  - Create `src/server/upload.ts` with createServerFn
  - Accept FormData with file
  - Resize to max 1200px width
  - Convert to WebP
  - Upload to S3, return URL

  **Must NOT do**:
  - Don't accept GET for file upload
  - Don't store files locally (use S3)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-4, 6)
  - **Blocks**: Task 9, 17
  - **Blocked By**: Task 4

  **References**:
  - `src/db/index.ts` - Server function pattern
  - TanStack Start docs for createServerFn

  **Acceptance Criteria**:
  - [ ] sharp installed
  - [ ] uploadImage server function exists
  - [ ] Returns S3 URL on success
  - [ ] Handles errors gracefully

  **QA Scenarios**:
  ```
  Scenario: Image upload works
    Tool: Bash (curl)
    Steps:
      1. POST to upload endpoint with test image
      2. Check response has URL
    Expected Result: Returns { url: "https://..." }
    Evidence: .sisyphus/evidence/task-05-upload.txt
  ```

- [ ] 6. **Seed Data**

  **What to do**:
  - Create `src/db/seed.ts`
  - Insert predefined categories: Starters, Mains, Desserts, Drinks, Sides
  - Insert predefined allergens: Nuts, Dairy, Gluten, Shellfish, Eggs, Soy, Fish, Sesame
  - Insert predefined dietary tags: Vegan, Vegetarian, Gluten-Free, Dairy-Free, Nut-Free
  - Create npm script: db:seed

  **Must NOT do**:
  - Don't seed on every app start
  - Don't duplicate entries

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: [`using-drizzle-queries`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-5)
  - **Blocks**: None directly
  - **Blocked By**: Task 2

  **References**:
  - `src/db/schema.ts` - Table definitions

  **Acceptance Criteria**:
  - [ ] 5 categories seeded
  - [ ] 8 allergens seeded
  - [ ] 5 dietary tags seeded
  - [ ] bun run db:seed works

  **QA Scenarios**:
  ```
  Scenario: Seed data exists
    Tool: Bash
    Steps:
      1. Run `bun run db:seed`
      2. Query database for categories
    Expected Result: 5 categories present
    Evidence: .sisyphus/evidence/task-06-seed.txt
  ```

- [ ] 7. **Restaurant Server Functions**

  **What to do**:
  - Create `src/server/restaurants.ts`
  - createRestaurant(name): Create new restaurant
  - getRestaurant(id): Get restaurant by ID
  - getRestaurants(): List all restaurants

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: [`using-drizzle-queries`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8-11)
  - **Blocks**: Task 13
  - **Blocked By**: Tasks 1, 2

  **Acceptance Criteria**:
  - [ ] createRestaurant works
  - [ ] getRestaurant returns restaurant with menus

  **QA Scenarios**:
  ```
  Scenario: Create restaurant
    Tool: Bash (curl)
    Steps:
      1. POST to createRestaurant with name "Test Restaurant"
    Expected Result: Returns { id, name }
    Evidence: .sisyphus/evidence/task-07-restaurant.txt
  ```

- [ ] 8. **Menu Server Functions**

  **What to do**:
  - Create `src/server/menus.ts`
  - createMenu(restaurantId, name, email, password): Create menu with hashed password
  - getMenu(id): Get menu with items
  - getMenusByRestaurant(restaurantId): List menus
  - verifyMenuPassword(id, password): Check password

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: [`using-drizzle-queries`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 7, 9-11)
  - **Blocks**: Tasks 14, 16
  - **Blocked By**: Tasks 1, 2

  **Acceptance Criteria**:
  - [ ] createMenu hashes password
  - [ ] verifyMenuPassword works

  **QA Scenarios**:
  ```
  Scenario: Create and verify menu
    Tool: Bash (curl)
    Steps:
      1. Create menu with password "secret123"
      2. Verify with correct password
    Expected Result: Correct password returns true
    Evidence: .sisyphus/evidence/task-08-menu.txt
  ```

- [ ] 9. **Menu Item Server Functions**

  **What to do**:
  - Create `src/server/menu-items.ts`
  - createMenuItem(menuId, data): Create item
  - getMenuItems(menuId): Get all items
  - updateMenuItem(id, data): Update item
  - deleteMenuItem(id): Delete item

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: [`using-drizzle-queries`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 7-8, 10-11)
  - **Blocks**: Task 17
  - **Blocked By**: Tasks 1, 2, 5

  **Acceptance Criteria**:
  - [ ] createMenuItem works
  - [ ] Allergens and dietary tags saved

  **QA Scenarios**:
  ```
  Scenario: Create menu item
    Tool: Bash (curl)
    Steps:
      1. Create item with name "Burger", price 1500
    Expected Result: Returns item with id
    Evidence: .sisyphus/evidence/task-09-item.txt
  ```

- [ ] 10. **QR Code Server Function**

  **What to do**:
  - Install qrcode package
  - Create `src/server/qr.ts`
  - generateQRCode(menuId, baseUrl): Generate QR SVG

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 7-9, 11)
  - **Blocks**: Task 15
  - **Blocked By**: Task 8

  **Acceptance Criteria**:
  - [ ] qrcode installed
  - [ ] generateQRCode returns SVG

  **QA Scenarios**:
  ```
  Scenario: Generate QR code
    Tool: Bash (curl)
    Steps:
      1. Call generateQRCode with menu ID
    Expected Result: Returns SVG string
    Evidence: .sisyphus/evidence/task-10-qr.txt
  ```

- [ ] 11. **Auth Middleware**

  **What to do**:
  - Create `src/server/auth.ts`
  - createAuthSession(menuId, password): Verify, return token
  - validateAuthSession(token): Check session
  - In-memory sessions (Map)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 7-10)
  - **Blocks**: Task 16
  - **Blocked By**: Task 2

  **Acceptance Criteria**:
  - [ ] createAuthSession works
  - [ ] validateAuthSession returns menuId

  **QA Scenarios**:
  ```
  Scenario: Auth session works
    Tool: Bash (curl)
    Steps:
      1. Create session with correct password
      2. Validate session token
    Expected Result: Validation returns menuId
    Evidence: .sisyphus/evidence/task-11-auth.txt
  ```

- [ ] 12. **Landing Page**

  **What to do**:
  - Update `src/routes/index.tsx`
  - Hero section with app description
  - "Create Restaurant" CTA button
  - Link to /restaurant/new

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 13-18)
  - **Blocks**: Task 19
  - **Blocked By**: Tasks 7-11

  **Acceptance Criteria**:
  - [ ] Landing page shows CTA
  - [ ] Link to /restaurant/new works

  **QA Scenarios**:
  ```
  Scenario: Landing page loads
    Tool: Playwright
    Steps:
      1. Navigate to /
      2. Click "Create Restaurant"
    Expected Result: Navigates to /restaurant/new
    Evidence: .sisyphus/evidence/task-12-landing.png
  ```

- [ ] 13. **Restaurant Routes**

  **What to do**:
  - Create `src/routes/restaurant/new.tsx` - Create restaurant form
  - Create `src/routes/restaurant/$id.tsx` - Restaurant detail with menus list
  - Form: name input, submit button
  - Detail: restaurant name, list of menus, "Create Menu" button

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 12, 14-18)
  - **Blocks**: Task 19
  - **Blocked By**: Task 7

  **Acceptance Criteria**:
  - [ ] Can create restaurant
  - [ ] Restaurant detail shows menus

  **QA Scenarios**:
  ```
  Scenario: Create restaurant flow
    Tool: Playwright
    Steps:
      1. Navigate to /restaurant/new
      2. Fill name "My Restaurant"
      3. Submit
    Expected Result: Redirects to restaurant detail
    Evidence: .sisyphus/evidence/task-13-restaurant.png
  ```

- [ ] 14. **Menu Public View**

  **What to do**:
  - Create `src/routes/menu/$id.tsx`
  - Display menu name
  - List items grouped by category
  - Show: name, description, price, photo, allergens, dietary tags
  - "Edit" link to /menu/$id/admin

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 12-13, 15-18)
  - **Blocks**: Task 19
  - **Blocked By**: Task 8

  **Acceptance Criteria**:
  - [ ] Menu displays all items
  - [ ] Items grouped by category
  - [ ] Photos display correctly

  **QA Scenarios**:
  ```
  Scenario: Menu page displays
    Tool: Playwright
    Steps:
      1. Navigate to /menu/{test-id}
      2. Check items visible
    Expected Result: Items displayed with photos
    Evidence: .sisyphus/evidence/task-14-menu.png
  ```

- [ ] 15. **QR Code Page**

  **What to do**:
  - Create `src/routes/menu/$id/qr.tsx`
  - Display QR code (react-qr-code)
  - Print button
  - Menu name and URL displayed
  - White background for printing

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 12-14, 16-18)
  - **Blocks**: Task 19
  - **Blocked By**: Task 10

  **Acceptance Criteria**:
  - [ ] QR code displays
  - [ ] Print button works

  **QA Scenarios**:
  ```
  Scenario: QR code displays
    Tool: Playwright
    Steps:
      1. Navigate to /menu/{id}/qr
      2. Check QR code visible
    Expected Result: QR code SVG visible
    Evidence: .sisyphus/evidence/task-15-qr.png
  ```

- [ ] 16. **Admin Dashboard**

  **What to do**:
  - Create `src/routes/menu/$id/admin.tsx`
  - Password gate form (email + password)
  - On success: show admin panel
  - Links: Manage Items, Settings, QR Code
  - Logout button

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 12-15, 17-18)
  - **Blocks**: Task 19
  - **Blocked By**: Tasks 8, 11

  **Acceptance Criteria**:
  - [ ] Password gate works
  - [ ] Admin panel shows on success

  **QA Scenarios**:
  ```
  Scenario: Admin login
    Tool: Playwright
    Steps:
      1. Navigate to /menu/{id}/admin
      2. Enter email and password
      3. Submit
    Expected Result: Admin panel shows
    Evidence: .sisyphus/evidence/task-16-admin.png
  ```

- [ ] 17. **Menu Item Management UI**

  **What to do**:
  - Create `src/routes/menu/$id/admin/items.tsx`
  - List items with edit/delete
  - Add item form: name, description, price, photo upload, category, allergens, dietary tags, prep time
  - Edit item modal/form

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 12-16, 18)
  - **Blocks**: Task 19
  - **Blocked By**: Task 9

  **Acceptance Criteria**:
  - [ ] Can add item with photo
  - [ ] Can edit item
  - [ ] Can delete item

  **QA Scenarios**:
  ```
  Scenario: Add menu item
    Tool: Playwright
    Steps:
      1. Navigate to admin items
      2. Click add
      3. Fill form, upload photo
      4. Submit
    Expected Result: Item appears in list
    Evidence: .sisyphus/evidence/task-17-items.png
  ```

- [ ] 18. **Photo Upload Component**

  **What to do**:
  - Create `src/components/PhotoUpload.tsx`
  - File input with preview
  - Upload progress indicator
  - Call uploadImage server function
  - Return photo URL on success

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 12-17)
  - **Blocks**: Task 19
  - **Blocked By**: Task 5

  **Acceptance Criteria**:
  - [ ] File input works
  - [ ] Preview shows
  - [ ] Upload completes with URL

  **QA Scenarios**:
  ```
  Scenario: Upload photo
    Tool: Playwright
    Steps:
      1. Select image file
      2. Check preview
      3. Submit form
    Expected Result: Photo uploaded, URL returned
    Evidence: .sisyphus/evidence/task-18-photo.png
  ```

- [ ] 19. **End-to-End Flow Verification**

  **What to do**:
  - Test complete flow: Create restaurant → Create menu → Add items → Generate QR → View menu
  - Fix any integration issues
  - Verify all data flows correctly

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 4 (sequential)
  - **Blocks**: Tasks 20, 21
  - **Blocked By**: Tasks 12-18

  **Acceptance Criteria**:
  - [ ] Full flow works
  - [ ] No console errors

  **QA Scenarios**:
  ```
  Scenario: Full E2E flow
    Tool: Playwright
    Steps:
      1. Create restaurant
      2. Create menu
      3. Add 3 items
      4. Generate QR
      5. View menu publicly
    Expected Result: All steps complete
    Evidence: .sisyphus/evidence/task-19-e2e.png
  ```

- [ ] 20. **UI Polish & Responsive Design**

  **What to do**:
  - Review all pages for mobile responsiveness
  - Fix layout issues
  - Ensure consistent styling with design tokens
  - Add loading states

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Task 21)
  - **Blocks**: None
  - **Blocked By**: Task 19

  **Acceptance Criteria**:
  - [ ] Mobile view works
  - [ ] No layout breaks

  **QA Scenarios**:
  ```
  Scenario: Mobile responsive
    Tool: Playwright
    Steps:
      1. Set viewport to 375px
      2. Navigate all pages
    Expected Result: No horizontal scroll
    Evidence: .sisyphus/evidence/task-20-mobile.png
  ```

- [ ] 21. **Docker Compose for Full Stack**

  **What to do**:
  - Update docker-compose.yml to include app service
  - Configure app to connect to RustFS
  - Add environment variables
  - Document startup instructions

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Task 20)
  - **Blocks**: None
  - **Blocked By**: Task 19

  **Acceptance Criteria**:
  - [ ] docker compose up starts everything
  - [ ] App connects to RustFS

  **QA Scenarios**:
  ```
  Scenario: Full stack starts
    Tool: Bash
    Steps:
      1. Run docker compose up
      2. Wait for services
      3. Curl localhost:3000
    Expected Result: App responds
    Evidence: .sisyphus/evidence/task-21-docker.txt
  ```

---

## Final Verification Wave

- [ ] F1. **Plan Compliance Audit** — `oracle`
  Verify all Must Have items implemented, all Must NOT Have absent.

- [ ] F2. **Code Quality Review** — `unspecified-high`
  Run tsc --noEmit, check for as any, @ts-ignore, unused imports.

- [ ] F3. **Real Manual QA** — `unspecified-high`
  Execute all QA scenarios, capture evidence.

- [ ] F4. **Scope Fidelity Check** — `deep`
  Verify 1:1 between spec and implementation.

---

## Commit Strategy

- **Wave 1**: `feat(db): add Drizzle + SQLite + schema`
- **Wave 2**: `feat(server): add restaurant/menu/item server functions`
- **Wave 3**: `feat(ui): add restaurant and menu pages`
- **Wave 4**: `feat: add docker-compose and polish`

---

## Success Criteria

### Verification Commands
```bash
bun --bun run dev          # Dev server starts
docker compose up -d      # RustFS starts
curl localhost:3000/menu/test-id  # Menu page loads
```

### Final Checklist
- [ ] All "Must Have" present
- [ ] All "Must NOT Have" absent
- [ ] RustFS Docker running
- [ ] QR codes generate correctly
- [ ] Photos upload to S3
- [ ] Password auth works
