import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { getMenuPublicFn } from '#/lib/server-fns'

type MenuPayload = {
  menu: {
    id: string
    name: string
    restaurantName: string
  }
  items: Array<{
    id: string
    name: string
    description: string
    priceLabel: string
    photoUrl: string | null
    prepTimeMinutes: number
    category: { id: string; name: string; sortOrder: number }
    allergens: Array<{ id: string; name: string }>
    dietaryTags: Array<{ id: string; name: string }>
  }>
}

export const Route = createFileRoute('/menu/$id/')({
  component: PublicMenuPage,
})

function PublicMenuPage() {
  const { id } = Route.useParams()
  const [data, setData] = useState<MenuPayload | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    setIsLoading(true)
    getMenuPublicFn({ data: { id } })
      .then((result) => {
        if (!cancelled) {
          setData(result as MenuPayload)
          setError(null)
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(requestError instanceof Error ? requestError.message : 'Failed to load menu')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const groupedItems = useMemo(() => {
    if (!data) {
      return [] as Array<{ categoryId: string; categoryName: string; items: MenuPayload['items'] }>
    }

    const map = new Map<string, { categoryName: string; items: MenuPayload['items'] }>()

    for (const item of data.items) {
      const existing = map.get(item.category.id)
      if (!existing) {
        map.set(item.category.id, { categoryName: item.category.name, items: [item] })
      } else {
        existing.items.push(item)
      }
    }

    return [...map.entries()].map(([categoryId, value]) => ({
      categoryId,
      categoryName: value.categoryName,
      items: value.items,
    }))
  }, [data])

  return (
    <main className="page-wrap px-4 py-12">
      {isLoading ? <p className="m-0 text-sm text-[var(--sea-ink-soft)]">Loading menu...</p> : null}

      {error ? (
        <section className="island-shell rounded-2xl p-6">
          <p className="m-0 text-sm text-[rgb(136,43,43)]">{error}</p>
        </section>
      ) : null}

      {data ? (
        <>
          <section className="island-shell rounded-3xl p-6 sm:p-8">
            <p className="island-kicker mb-2">{data.menu.restaurantName}</p>
            <h1 className="display-title m-0 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
              {data.menu.name}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/menu/$id/qr"
                params={{ id }}
                className="rounded-full border border-[var(--line)] bg-white/45 px-4 py-1.5 text-xs font-semibold text-[var(--sea-ink)] no-underline"
              >
                View QR
              </Link>
              <Link
                to="/menu/$id/admin"
                params={{ id }}
                className="rounded-full border border-[rgba(50,143,151,0.35)] bg-[rgba(79,184,178,0.14)] px-4 py-1.5 text-xs font-semibold text-[var(--lagoon-deep)] no-underline"
              >
                Admin
              </Link>
            </div>
          </section>

          <div className="mt-6 grid gap-6">
            {groupedItems.map((group) => (
              <section key={group.categoryId} className="island-shell rounded-2xl p-5 sm:p-6">
                <h2 className="mt-0 mb-4 text-2xl font-semibold text-[var(--sea-ink)]">{group.categoryName}</h2>
                <ul className="m-0 grid list-none gap-4 p-0">
                  {group.items.map((item) => (
                    <li key={item.id} className="rounded-2xl border border-[var(--line)] bg-[color-mix(in_oklab,var(--surface)_88%,white_12%)] p-4">
                      <div className="flex flex-wrap justify-between gap-3">
                        <div className="min-w-[220px] flex-1">
                          <h3 className="mt-0 mb-1 text-lg font-semibold text-[var(--sea-ink)]">{item.name}</h3>
                          <p className="mt-0 mb-3 text-sm leading-6 text-[var(--sea-ink-soft)]">{item.description}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {item.dietaryTags.map((tag) => (
                              <span
                                key={tag.id}
                                className="rounded-full border border-[rgba(50,143,151,0.28)] bg-[rgba(79,184,178,0.14)] px-2 py-0.5 text-[11px] font-semibold text-[var(--lagoon-deep)]"
                              >
                                {tag.name}
                              </span>
                            ))}
                            {item.allergens.map((allergen) => (
                              <span
                                key={allergen.id}
                                className="rounded-full border border-[rgba(23,58,64,0.2)] bg-white/45 px-2 py-0.5 text-[11px] font-semibold text-[var(--sea-ink-soft)]"
                              >
                                Contains: {allergen.name}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="w-full max-w-[220px] shrink-0">
                          {item.photoUrl ? (
                            <img
                              src={item.photoUrl}
                              alt={item.name}
                              className="h-28 w-full rounded-xl border border-[var(--line)] object-cover"
                            />
                          ) : (
                            <div className="flex h-28 w-full items-center justify-center rounded-xl border border-dashed border-[var(--line)] text-xs text-[var(--sea-ink-soft)]">
                              No photo
                            </div>
                          )}
                          <div className="mt-2 flex items-center justify-between text-sm">
                            <span className="font-semibold text-[var(--sea-ink)]">${item.priceLabel}</span>
                            <span className="text-[var(--sea-ink-soft)]">{item.prepTimeMinutes} min</span>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      ) : null}
    </main>
  )
}
