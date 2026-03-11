import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  createMenuItemFn,
  deleteMenuItemFn,
  getMenuAdminDataFn,
  uploadMenuPhotoFn,
} from '#/lib/server-fns'

export const Route = createFileRoute('/menu/$id/admin/items')({
  validateSearch: (search: Record<string, unknown>) => ({
    password: typeof search.password === 'string' ? search.password : '',
  }),
  component: MenuItemsAdminPage,
})

type Snapshot = {
  menu: {
    name: string
  }
  items: Array<{
    id: string
    name: string
    description: string
    priceLabel: string
    prepTimeMinutes: number
    category: { id: string; name: string }
    allergens: Array<{ id: string; name: string }>
    dietaryTags: Array<{ id: string; name: string }>
  }>
  lookups: {
    categories: Array<{ id: string; name: string }>
    allergens: Array<{ id: string; name: string }>
    dietaryTags: Array<{ id: string; name: string }>
  }
}

function MenuItemsAdminPage() {
  const { id } = Route.useParams()
  const { password } = Route.useSearch()

  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [prepTimeMinutes, setPrepTimeMinutes] = useState('10')
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([])
  const [selectedDietaryTags, setSelectedDietaryTags] = useState<string[]>([])
  const [photoFile, setPhotoFile] = useState<File | null>(null)

  const canOperate = Boolean(password)

  async function refresh() {
    if (!password) {
      setError('Missing password in URL search. Return to admin and unlock again.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const result = await getMenuAdminDataFn({
        data: {
          menuId: id,
          password,
        },
      })
      setSnapshot(result as Snapshot)
      setCategoryId((current) => current || (result as Snapshot).lookups.categories[0]?.id || '')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Failed to load admin data')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [id, password])

  const categories = snapshot?.lookups.categories ?? []
  const allergens = snapshot?.lookups.allergens ?? []
  const dietaryTags = snapshot?.lookups.dietaryTags ?? []

  const selectedSummary = useMemo(
    () => `${selectedAllergens.length} allergens · ${selectedDietaryTags.length} dietary tags`,
    [selectedAllergens.length, selectedDietaryTags.length],
  )

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!canOperate || !categoryId) {
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      let photoUrl: string | undefined

      if (photoFile) {
        const formData = new FormData()
        formData.append('menuId', id)
        formData.append('password', password)
        formData.append('file', photoFile)

        const uploadResult = await uploadMenuPhotoFn({
          data: formData,
        })

        photoUrl = uploadResult.photoUrl
      }

      await createMenuItemFn({
        data: {
          menuId: id,
          password,
          name,
          description,
          price,
          photoUrl,
          categoryId,
          allergens: selectedAllergens,
          dietaryTags: selectedDietaryTags,
          prepTimeMinutes: Number(prepTimeMinutes),
        },
      })

      setName('')
      setDescription('')
      setPrice('')
      setPrepTimeMinutes('10')
      setSelectedAllergens([])
      setSelectedDietaryTags([])
      setPhotoFile(null)
      await refresh()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to create item')
    } finally {
      setIsSaving(false)
    }
  }

  async function removeItem(itemId: string) {
    if (!canOperate) {
      return
    }

    if (!window.confirm('Delete this item?')) {
      return
    }

    setError(null)

    try {
      await deleteMenuItemFn({
        data: {
          menuId: id,
          itemId,
          password,
        },
      })
      await refresh()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete item')
    }
  }

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="island-kicker mb-2">Admin · Items</p>
            <h1 className="display-title m-0 text-4xl font-bold text-[var(--sea-ink)]">
              {snapshot?.menu.name ?? 'Manage Menu Items'}
            </h1>
          </div>
          <Link
            to="/menu/$id/admin"
            params={{ id }}
            className="rounded-full border border-[var(--line)] bg-white/55 px-4 py-2 text-xs font-semibold text-[var(--sea-ink)] no-underline"
          >
            Back to Admin
          </Link>
        </div>

        {error ? (
          <p className="mt-4 mb-0 rounded-lg border border-[rgba(190,59,59,0.3)] bg-[rgba(190,59,59,0.08)] px-3 py-2 text-sm text-[rgb(136,43,43)]">
            {error}
          </p>
        ) : null}

        <form className="mt-6 grid gap-4 rounded-2xl border border-[var(--line)] bg-[color-mix(in_oklab,var(--surface)_86%,white_14%)] p-4" onSubmit={onSubmit}>
          <h2 className="m-0 text-lg font-semibold text-[var(--sea-ink)]">Add Item</h2>

          <label className="grid gap-1 text-sm font-semibold text-[var(--sea-ink)]">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
              required
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold text-[var(--sea-ink)]">
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-24 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
              required
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-sm font-semibold text-[var(--sea-ink)]">
              Price
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
                placeholder="12.90"
                required
              />
            </label>

            <label className="grid gap-1 text-sm font-semibold text-[var(--sea-ink)]">
              Category
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
                required
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1 text-sm font-semibold text-[var(--sea-ink)]">
              Prep time (min)
              <input
                type="number"
                min="1"
                value={prepTimeMinutes}
                onChange={(event) => setPrepTimeMinutes(event.target.value)}
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
                required
              />
            </label>
          </div>

          <label className="grid gap-1 text-sm font-semibold text-[var(--sea-ink)]">
            Photo (optional)
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setPhotoFile(event.target.files?.[0] ?? null)}
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <fieldset className="rounded-lg border border-[var(--line)] p-3">
              <legend className="px-1 text-xs font-semibold text-[var(--sea-ink-soft)]">Allergens</legend>
              <div className="grid gap-1.5">
                {allergens.map((allergen) => {
                  const checked = selectedAllergens.includes(allergen.id)
                  return (
                    <label key={allergen.id} className="flex items-center gap-2 text-xs text-[var(--sea-ink)]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => {
                          setSelectedAllergens((current) => {
                            if (event.target.checked) {
                              return [...current, allergen.id]
                            }
                            return current.filter((value) => value !== allergen.id)
                          })
                        }}
                      />
                      {allergen.name}
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <fieldset className="rounded-lg border border-[var(--line)] p-3">
              <legend className="px-1 text-xs font-semibold text-[var(--sea-ink-soft)]">Dietary tags</legend>
              <div className="grid gap-1.5">
                {dietaryTags.map((tag) => {
                  const checked = selectedDietaryTags.includes(tag.id)
                  return (
                    <label key={tag.id} className="flex items-center gap-2 text-xs text-[var(--sea-ink)]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => {
                          setSelectedDietaryTags((current) => {
                            if (event.target.checked) {
                              return [...current, tag.id]
                            }
                            return current.filter((value) => value !== tag.id)
                          })
                        }}
                      />
                      {tag.name}
                    </label>
                  )
                })}
              </div>
            </fieldset>
          </div>

          <p className="m-0 text-xs text-[var(--sea-ink-soft)]">Selected: {selectedSummary}</p>

          <button
            type="submit"
            disabled={isSaving || isLoading || !canOperate}
            className="inline-flex items-center justify-center rounded-full border border-[rgba(50,143,151,0.35)] bg-[rgba(79,184,178,0.18)] px-4 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSaving ? 'Saving...' : 'Add Item'}
          </button>
        </form>
      </section>

      <section className="island-shell mt-6 rounded-2xl p-6">
        <h2 className="mt-0 mb-4 text-xl font-semibold text-[var(--sea-ink)]">Current Items</h2>
        {isLoading ? <p className="m-0 text-sm text-[var(--sea-ink-soft)]">Loading items...</p> : null}

        {!isLoading && snapshot?.items.length ? (
          <ul className="m-0 grid list-none gap-3 p-0">
            {snapshot.items.map((item) => (
              <li key={item.id} className="rounded-xl border border-[var(--line)] bg-[color-mix(in_oklab,var(--surface)_88%,white_12%)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-base font-semibold text-[var(--sea-ink)]">{item.name}</h3>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="rounded-full border border-[rgba(190,59,59,0.35)] bg-[rgba(190,59,59,0.08)] px-3 py-1 text-xs font-semibold text-[rgb(136,43,43)]"
                  >
                    Delete
                  </button>
                </div>
                <p className="my-1 text-sm text-[var(--sea-ink-soft)]">{item.description}</p>
                <p className="m-0 text-xs text-[var(--sea-ink-soft)]">
                  ${item.priceLabel} · {item.prepTimeMinutes} min · {item.category.name}
                </p>
              </li>
            ))}
          </ul>
        ) : null}

        {!isLoading && !snapshot?.items.length ? (
          <p className="m-0 text-sm text-[var(--sea-ink-soft)]">No items added yet.</p>
        ) : null}
      </section>
    </main>
  )
}
