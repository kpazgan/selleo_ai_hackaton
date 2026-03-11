import { relations, sql } from 'drizzle-orm'
import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const restaurants = sqliteTable('restaurants', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
})

export const menus = sqliteTable('menus', {
  id: text('id').primaryKey(),
  restaurantId: text('restaurant_id')
    .notNull()
    .references(() => restaurants.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  managerEmail: text('manager_email').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
})

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
})

export const allergens = sqliteTable('allergens', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  icon: text('icon').notNull().default('dot'),
})

export const dietaryTags = sqliteTable('dietary_tags', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  icon: text('icon').notNull().default('leaf'),
})

export const menuItems = sqliteTable('menu_items', {
  id: text('id').primaryKey(),
  menuId: text('menu_id')
    .notNull()
    .references(() => menus.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull(),
  priceCents: integer('price_cents').notNull(),
  photoUrl: text('photo_url'),
  categoryId: text('category_id')
    .notNull()
    .references(() => categories.id),
  prepTimeMinutes: integer('prep_time_minutes').notNull().default(10),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
})

export const menuItemAllergens = sqliteTable(
  'menu_item_allergens',
  {
    menuItemId: text('menu_item_id')
      .notNull()
      .references(() => menuItems.id, { onDelete: 'cascade' }),
    allergenId: text('allergen_id')
      .notNull()
      .references(() => allergens.id),
  },
  (table) => [primaryKey({ columns: [table.menuItemId, table.allergenId] })],
)

export const menuItemDietaryTags = sqliteTable(
  'menu_item_dietary_tags',
  {
    menuItemId: text('menu_item_id')
      .notNull()
      .references(() => menuItems.id, { onDelete: 'cascade' }),
    dietaryTagId: text('dietary_tag_id')
      .notNull()
      .references(() => dietaryTags.id),
  },
  (table) => [primaryKey({ columns: [table.menuItemId, table.dietaryTagId] })],
)

export const restaurantsRelations = relations(restaurants, ({ many }) => ({
  menus: many(menus),
}))

export const menusRelations = relations(menus, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [menus.restaurantId],
    references: [restaurants.id],
  }),
  items: many(menuItems),
}))

export const menuItemsRelations = relations(menuItems, ({ one, many }) => ({
  menu: one(menus, {
    fields: [menuItems.menuId],
    references: [menus.id],
  }),
  category: one(categories, {
    fields: [menuItems.categoryId],
    references: [categories.id],
  }),
  allergens: many(menuItemAllergens),
  dietaryTags: many(menuItemDietaryTags),
}))

export const menuItemAllergensRelations = relations(menuItemAllergens, ({ one }) => ({
  menuItem: one(menuItems, {
    fields: [menuItemAllergens.menuItemId],
    references: [menuItems.id],
  }),
  allergen: one(allergens, {
    fields: [menuItemAllergens.allergenId],
    references: [allergens.id],
  }),
}))

export const menuItemDietaryTagsRelations = relations(menuItemDietaryTags, ({ one }) => ({
  menuItem: one(menuItems, {
    fields: [menuItemDietaryTags.menuItemId],
    references: [menuItems.id],
  }),
  dietaryTag: one(dietaryTags, {
    fields: [menuItemDietaryTags.dietaryTagId],
    references: [dietaryTags.id],
  }),
}))

export type Restaurant = typeof restaurants.$inferSelect
export type Menu = typeof menus.$inferSelect
export type MenuItem = typeof menuItems.$inferSelect
