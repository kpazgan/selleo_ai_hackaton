import QRCode from 'qrcode'
import { createServerFn } from '@tanstack/react-start'
import {
  createMenu,
  createMenuItem,
  createRestaurant,
  deleteMenuItem,
  getMenuAdminSnapshot,
  getMenuPublic,
  getRestaurantWithMenus,
  listRestaurants,
  updateMenuSettings,
  verifyMenuPassword,
} from '#/lib/menu-service'
import { uploadMenuPhoto } from '#/lib/storage'

function requiredString(value: unknown, fieldName: string) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${fieldName} is required`)
  }
  return value
}

function getBaseUrl(baseUrl?: string) {
  if (baseUrl && baseUrl.trim()) {
    return baseUrl.replace(/\/$/, '')
  }

  if (process.env.PUBLIC_BASE_URL) {
    return process.env.PUBLIC_BASE_URL.replace(/\/$/, '')
  }

  return 'http://localhost:3000'
}

export const getLandingDataFn = createServerFn({ method: 'GET' }).handler(() => {
  return {
    restaurants: listRestaurants(),
  }
})

export const createRestaurantFn = createServerFn({ method: 'POST' })
  .inputValidator((input: { name: string }) => input)
  .handler(({ data }) => createRestaurant(data))

export const getRestaurantFn = createServerFn({ method: 'GET' })
  .inputValidator((input: { id: string }) => input)
  .handler(({ data }) => getRestaurantWithMenus(data.id))

export const createMenuFn = createServerFn({ method: 'POST' })
  .inputValidator(
    (input: {
      restaurantId: string
      name: string
      managerEmail: string
      password: string
    }) => input,
  )
  .handler(({ data }) => createMenu(data))

export const getMenuPublicFn = createServerFn({ method: 'GET' })
  .inputValidator((input: { id: string }) => input)
  .handler(({ data }) => getMenuPublic(data.id))

export const getMenuQrFn = createServerFn({ method: 'GET' })
  .inputValidator((input: { id: string; baseUrl?: string }) => input)
  .handler(async ({ data }) => {
    const menu = getMenuPublic(data.id)
    const menuUrl = `${getBaseUrl(data.baseUrl)}/menu/${data.id}`

    const printableSvg = await QRCode.toString(menuUrl, {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 640,
    })

    return {
      menu: menu.menu,
      menuUrl,
      printableSvg,
    }
  })

export const verifyMenuPasswordFn = createServerFn({ method: 'POST' })
  .inputValidator((input: { menuId: string; password: string }) => input)
  .handler(({ data }) => verifyMenuPassword(data))

export const getMenuAdminDataFn = createServerFn({ method: 'POST' })
  .inputValidator((input: { menuId: string; password: string }) => input)
  .handler(async ({ data }) => {
    const valid = await verifyMenuPassword(data)
    if (!valid) {
      throw new Error('Invalid password')
    }

    return getMenuAdminSnapshot(data.menuId)
  })

export const createMenuItemFn = createServerFn({ method: 'POST' })
  .inputValidator(
    (input: {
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
    }) => input,
  )
  .handler(({ data }) => createMenuItem(data))

export const updateMenuSettingsFn = createServerFn({ method: 'POST' })
  .inputValidator(
    (input: {
      menuId: string
      password: string
      name: string
      managerEmail: string
      nextPassword?: string
    }) => input,
  )
  .handler(({ data }) => updateMenuSettings(data))

export const deleteMenuItemFn = createServerFn({ method: 'POST' })
  .inputValidator((input: { menuId: string; itemId: string; password: string }) => input)
  .handler(({ data }) => deleteMenuItem(data))

export const uploadMenuPhotoFn = createServerFn({ method: 'POST' })
  .inputValidator((input: FormData) => input)
  .handler(async ({ data }) => {
    const menuId = requiredString(data.get('menuId'), 'menuId')
    const password = requiredString(data.get('password'), 'password')
    const file = data.get('file')

    if (!(file instanceof File)) {
      throw new Error('file is required')
    }

    const valid = await verifyMenuPassword({ menuId, password })
    if (!valid) {
      throw new Error('Invalid password')
    }

    return uploadMenuPhoto({ menuId, file })
  })
