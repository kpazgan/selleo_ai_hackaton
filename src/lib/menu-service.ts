import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { and, asc, eq, inArray } from 'drizzle-orm'
import { db } from '#/db/client'
import {
  allergens,
  categories,
  dietaryTags,
  menuItemAllergens,
  menuItemDietaryTags,
  menuItems,
  menus,
  restaurants,
} from '#/db/schema'

export type LookupOption = {
  id: string
  name: string
}

export function listRestaurants() {
  return db.select().from(restaurants).orderBy(asc(restaurants.createdAt)).all()
}

export function createRestaurant(data: { name: string }) {
  const name = data.name.trim()
  if (!name) {
    throw new Error('Restaurant name is required')
  }

  const id = crypto.randomUUID()

  db.insert(restaurants)
    .values({
      id,
      name,
    })
    .run()

  return { id }
}

export function getRestaurantWithMenus(restaurantId: string) {
  const restaurant = db
    .select()
    .from(restaurants)
    .where(eq(restaurants.id, restaurantId))
    .get()

  if (!restaurant) {
    throw new Error('Restaurant not found')
  }

  const records = db
    .select({
      id: menus.id,
      name: menus.name,
      managerEmail: menus.managerEmail,
      createdAt: menus.createdAt,
      itemCount: menuItems.id,
    })
    .from(menus)
    .leftJoin(menuItems, eq(menuItems.menuId, menus.id))
    .where(eq(menus.restaurantId, restaurantId))
    .all()

  const menuById = new Map<
    string,
    {
      id: string
      name: string
      managerEmail: string
      createdAt: Date
      itemCount: number
    }
  >()

  for (const record of records) {
    const existing = menuById.get(record.id)

    if (!existing) {
      menuById.set(record.id, {
        id: record.id,
        name: record.name,
        managerEmail: record.managerEmail,
        createdAt: record.createdAt,
        itemCount: record.itemCount ? 1 : 0,
      })
      continue
    }

    existing.itemCount += record.itemCount ? 1 : 0
  }

  return {
    restaurant,
    menus: [...menuById.values()].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    ),
  }
}

export async function createMenu(data: {
  restaurantId: string
  name: string
  managerEmail: string
  password: string
}) {
  const restaurant = db
    .select()
    .from(restaurants)
    .where(eq(restaurants.id, data.restaurantId))
    .get()

  if (!restaurant) {
    throw new Error('Restaurant not found')
  }

  const menuName = data.name.trim()
  const managerEmail = data.managerEmail.trim().toLowerCase()

  if (!menuName) {
    throw new Error('Menu name is required')
  }

  if (!managerEmail || !managerEmail.includes('@')) {
    throw new Error('A valid manager email is required')
  }

  if (data.password.length < 6) {
    throw new Error('Password must have at least 6 characters')
  }

  const id = crypto.randomUUID()
  const passwordHash = await bcrypt.hash(data.password, 10)

  db.insert(menus)
    .values({
      id,
      restaurantId: data.restaurantId,
      name: menuName,
      managerEmail,
      passwordHash,
    })
    .run()

  return { id }
}

export async function verifyMenuPassword(data: {
  menuId: string
  password: string
}) {
  const menu = db
    .select({
      id: menus.id,
      passwordHash: menus.passwordHash,
    })
    .from(menus)
    .where(eq(menus.id, data.menuId))
    .get()

  if (!menu) {
    return false
  }

  return bcrypt.compare(data.password, menu.passwordHash)
}

export function getLookupData() {
  return {
    categories: db
      .select({
        id: categories.id,
        name: categories.name,
      })
      .from(categories)
      .orderBy(asc(categories.sortOrder))
      .all(),
    allergens: db
      .select({
        id: allergens.id,
        name: allergens.name,
      })
      .from(allergens)
      .orderBy(asc(allergens.name))
      .all(),
    dietaryTags: db
      .select({
        id: dietaryTags.id,
        name: dietaryTags.name,
      })
      .from(dietaryTags)
      .orderBy(asc(dietaryTags.name))
      .all(),
  }
}

function formatPrice(priceCents: number) {
  return (priceCents / 100).toFixed(2)
}

export function getMenuPublic(menuId: string) {
  const menuRecord = db
    .select({
      id: menus.id,
      name: menus.name,
      restaurantName: restaurants.name,
    })
    .from(menus)
    .innerJoin(restaurants, eq(restaurants.id, menus.restaurantId))
    .where(eq(menus.id, menuId))
    .get()

  if (!menuRecord) {
    throw new Error('Menu not found')
  }

  const itemRows = db
    .select({
      id: menuItems.id,
      name: menuItems.name,
      description: menuItems.description,
      priceCents: menuItems.priceCents,
      photoUrl: menuItems.photoUrl,
      prepTimeMinutes: menuItems.prepTimeMinutes,
      categoryId: categories.id,
      categoryName: categories.name,
      categorySort: categories.sortOrder,
    })
    .from(menuItems)
    .innerJoin(categories, eq(categories.id, menuItems.categoryId))
    .where(eq(menuItems.menuId, menuId))
    .orderBy(asc(categories.sortOrder), asc(menuItems.name))
    .all()

  const itemIds = itemRows.map((item) => item.id)

  const itemAllergenRows = itemIds.length
    ? db
        .select({
          menuItemId: menuItemAllergens.menuItemId,
          id: allergens.id,
          name: allergens.name,
        })
        .from(menuItemAllergens)
        .innerJoin(allergens, eq(allergens.id, menuItemAllergens.allergenId))
        .where(inArray(menuItemAllergens.menuItemId, itemIds))
        .all()
    : []

  const itemDietaryRows = itemIds.length
    ? db
        .select({
          menuItemId: menuItemDietaryTags.menuItemId,
          id: dietaryTags.id,
          name: dietaryTags.name,
        })
        .from(menuItemDietaryTags)
        .innerJoin(dietaryTags, eq(dietaryTags.id, menuItemDietaryTags.dietaryTagId))
        .where(inArray(menuItemDietaryTags.menuItemId, itemIds))
        .all()
    : []

  const allergensMap = new Map<string, LookupOption[]>()
  for (const row of itemAllergenRows) {
    const existing = allergensMap.get(row.menuItemId) ?? []
    existing.push({ id: row.id, name: row.name })
    allergensMap.set(row.menuItemId, existing)
  }

  const dietaryMap = new Map<string, LookupOption[]>()
  for (const row of itemDietaryRows) {
    const existing = dietaryMap.get(row.menuItemId) ?? []
    existing.push({ id: row.id, name: row.name })
    dietaryMap.set(row.menuItemId, existing)
  }

  const items = itemRows.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    priceCents: item.priceCents,
    priceLabel: formatPrice(item.priceCents),
    photoUrl: item.photoUrl,
    prepTimeMinutes: item.prepTimeMinutes,
    category: {
      id: item.categoryId,
      name: item.categoryName,
      sortOrder: item.categorySort,
    },
    allergens: allergensMap.get(item.id) ?? [],
    dietaryTags: dietaryMap.get(item.id) ?? [],
  }))

  return {
    menu: menuRecord,
    items,
  }
}

export async function updateMenuSettings(data: {
  menuId: string
  password: string
  name: string
  managerEmail: string
  nextPassword?: string
}) {
  const canEdit = await verifyMenuPassword({
    menuId: data.menuId,
    password: data.password,
  })

  if (!canEdit) {
    throw new Error('Invalid password')
  }

  const updates: {
    name: string
    managerEmail: string
    passwordHash?: string
  } = {
    name: data.name.trim(),
    managerEmail: data.managerEmail.trim().toLowerCase(),
  }

  if (!updates.name) {
    throw new Error('Menu name is required')
  }

  if (!updates.managerEmail.includes('@')) {
    throw new Error('Valid manager email is required')
  }

  if (data.nextPassword && data.nextPassword.length < 6) {
    throw new Error('New password must have at least 6 characters')
  }

  if (data.nextPassword) {
    updates.passwordHash = await bcrypt.hash(data.nextPassword, 10)
  }

  db.update(menus).set(updates).where(eq(menus.id, data.menuId)).run()

  return { ok: true }
}

export async function createMenuItem(data: {
  menuId: string
  password: string
  name: string
  description: string
  price: string
  photoUrl?: string
  categoryId: string
  allergens: string[]
  dietaryTags: string[]
  prepTimeMinutes: number
}) {
  const canEdit = await verifyMenuPassword({
    menuId: data.menuId,
    password: data.password,
  })

  if (!canEdit) {
    throw new Error('Invalid password')
  }

  const priceValue = Number(data.price)
  if (Number.isNaN(priceValue) || priceValue <= 0) {
    throw new Error('Price must be greater than 0')
  }

  if (!data.name.trim()) {
    throw new Error('Item name is required')
  }

  if (!data.description.trim()) {
    throw new Error('Item description is required')
  }

  const category = db
    .select()
    .from(categories)
    .where(eq(categories.id, data.categoryId))
    .get()

  if (!category) {
    throw new Error('Category is invalid')
  }

  const menu = db.select().from(menus).where(eq(menus.id, data.menuId)).get()
  if (!menu) {
    throw new Error('Menu not found')
  }

  const id = crypto.randomUUID()

  db.insert(menuItems)
    .values({
      id,
      menuId: data.menuId,
      name: data.name.trim(),
      description: data.description.trim(),
      priceCents: Math.round(priceValue * 100),
      photoUrl: data.photoUrl,
      categoryId: data.categoryId,
      prepTimeMinutes: Math.max(1, Math.round(data.prepTimeMinutes)),
    })
    .run()

  if (data.allergens.length) {
    const allergenRows = data.allergens.map((allergenId) => ({
      menuItemId: id,
      allergenId,
    }))

    db.insert(menuItemAllergens).values(allergenRows).run()
  }

  if (data.dietaryTags.length) {
    const dietaryRows = data.dietaryTags.map((dietaryTagId) => ({
      menuItemId: id,
      dietaryTagId,
    }))

    db.insert(menuItemDietaryTags).values(dietaryRows).run()
  }

  return { id }
}

export async function deleteMenuItem(data: {
  menuId: string
  itemId: string
  password: string
}) {
  const canEdit = await verifyMenuPassword({
    menuId: data.menuId,
    password: data.password,
  })

  if (!canEdit) {
    throw new Error('Invalid password')
  }

  db.delete(menuItems)
    .where(and(eq(menuItems.menuId, data.menuId), eq(menuItems.id, data.itemId)))
    .run()

  return { ok: true }
}

export function getMenuAdminSnapshot(menuId: string) {
  const menu = db
    .select({
      id: menus.id,
      name: menus.name,
      managerEmail: menus.managerEmail,
      restaurantName: restaurants.name,
    })
    .from(menus)
    .innerJoin(restaurants, eq(restaurants.id, menus.restaurantId))
    .where(eq(menus.id, menuId))
    .get()

  if (!menu) {
    throw new Error('Menu not found')
  }

  const publicData = getMenuPublic(menuId)

  return {
    menu,
    items: publicData.items,
    lookups: getLookupData(),
  }
}
