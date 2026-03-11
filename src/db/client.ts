import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { Database } from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'
import { allergens, categories, dietaryTags } from '#/db/schema'
import * as schema from '#/db/schema'
import {
  DEFAULT_ALLERGENS,
  DEFAULT_CATEGORIES,
  DEFAULT_DIETARY_TAGS,
} from '#/lib/constants'

const dbFile = resolve(process.cwd(), process.env.DB_FILE ?? 'data/menu-app.db')
mkdirSync(dirname(dbFile), { recursive: true })

const sqlite = new Database(dbFile, { create: true })
sqlite.exec('PRAGMA journal_mode = WAL;')
sqlite.exec('PRAGMA foreign_keys = ON;')

let initialized = false

function initSchema() {
  if (initialized) {
    return
  }

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS restaurants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    );

    CREATE TABLE IF NOT EXISTS menus (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      manager_email TEXT NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS allergens (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'dot'
    );

    CREATE TABLE IF NOT EXISTS dietary_tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'leaf'
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      menu_id TEXT NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      photo_url TEXT,
      category_id TEXT NOT NULL REFERENCES categories(id),
      prep_time_minutes INTEGER NOT NULL DEFAULT 10,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
    );

    CREATE TABLE IF NOT EXISTS menu_item_allergens (
      menu_item_id TEXT NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
      allergen_id TEXT NOT NULL REFERENCES allergens(id),
      PRIMARY KEY (menu_item_id, allergen_id)
    );

    CREATE TABLE IF NOT EXISTS menu_item_dietary_tags (
      menu_item_id TEXT NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
      dietary_tag_id TEXT NOT NULL REFERENCES dietary_tags(id),
      PRIMARY KEY (menu_item_id, dietary_tag_id)
    );
  `)

  initialized = true
}

export const db = drizzle(sqlite, { schema })

function seedLookups() {
  const existingCategories = db.select().from(categories).all()
  if (!existingCategories.length) {
    db.insert(categories).values([...DEFAULT_CATEGORIES]).run()
  }

  const existingAllergens = db.select().from(allergens).all()
  if (!existingAllergens.length) {
    db.insert(allergens).values([...DEFAULT_ALLERGENS]).run()
  }

  const existingDietaryTags = db.select().from(dietaryTags).all()
  if (!existingDietaryTags.length) {
    db.insert(dietaryTags).values([...DEFAULT_DIETARY_TAGS]).run()
  }
}

initSchema()
seedLookups()
