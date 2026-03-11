import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getRestaurantFn } from '#/lib/server-fns'

type RestaurantData = {
  restaurant: {
    id: string
    name: string
    createdAt: string | number | Date
  }
  menus: Array<{
    id: string
    name: string
    managerEmail: string
    itemCount: number
    createdAt: string | number | Date
  }>
}

export const Route = createFileRoute('/restaurant/$id/')({
  component: RestaurantDetailPage,
})

function asDate(value: string | number | Date) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Recently'
  }
  return date.toLocaleDateString()
}

function RestaurantDetailPage() {
  const { id } = Route.useParams()
  const [data, setData] = useState<RestaurantData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    setIsLoading(true)
    setError(null)

    getRestaurantFn({ data: { id } })
      .then((result) => {
        if (!cancelled) {
          setData(result as RestaurantData)
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(requestError instanceof Error ? requestError.message : 'Failed to load restaurant')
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

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="island-kicker mb-2">Restaurant</p>
            <h1 className="display-title m-0 text-4xl font-bold text-[var(--sea-ink)]">
              {data?.restaurant.name ?? 'Loading...'}
            </h1>
          </div>
          <Link
            to="/restaurant/$id/menu/new"
            params={{ id }}
            className="rounded-full border border-[rgba(50,143,151,0.35)] bg-[rgba(79,184,178,0.14)] px-4 py-2 text-sm font-semibold text-[var(--lagoon-deep)] no-underline"
          >
            Create Menu
          </Link>
        </div>

        <p className="mt-4 mb-0 text-sm text-[var(--sea-ink-soft)]">
          Manage multiple public menus and keep separate credentials per menu.
        </p>
      </section>

      <section className="island-shell mt-6 rounded-2xl p-6">
        <h2 className="mt-0 mb-4 text-xl font-semibold text-[var(--sea-ink)]">Menus</h2>

        {isLoading ? <p className="m-0 text-sm text-[var(--sea-ink-soft)]">Loading menus...</p> : null}
        {error ? (
          <p className="m-0 rounded-lg border border-[rgba(190,59,59,0.3)] bg-[rgba(190,59,59,0.08)] px-3 py-2 text-sm text-[rgb(136,43,43)]">
            {error}
          </p>
        ) : null}

        {!isLoading && !error && data?.menus.length ? (
          <ul className="m-0 grid list-none gap-3 p-0">
            {data.menus.map((menu) => (
              <li key={menu.id}>
                <article className="rounded-xl border border-[var(--line)] bg-[color-mix(in_oklab,var(--surface)_88%,white_12%)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="m-0 text-base font-semibold text-[var(--sea-ink)]">{menu.name}</h3>
                    <span className="rounded-full bg-[rgba(79,184,178,0.18)] px-2.5 py-1 text-xs font-semibold text-[var(--lagoon-deep)]">
                      {menu.itemCount} item{menu.itemCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <p className="my-2 text-xs text-[var(--sea-ink-soft)]">
                    Manager: {menu.managerEmail} · Created {asDate(menu.createdAt)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to="/menu/$id"
                      params={{ id: menu.id }}
                      className="rounded-full border border-[var(--line)] bg-white/45 px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink)] no-underline"
                    >
                      Public View
                    </Link>
                    <Link
                      to="/menu/$id/qr"
                      params={{ id: menu.id }}
                      className="rounded-full border border-[var(--line)] bg-white/45 px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink)] no-underline"
                    >
                      QR Code
                    </Link>
                    <Link
                      to="/menu/$id/admin"
                      params={{ id: menu.id }}
                      className="rounded-full border border-[rgba(50,143,151,0.35)] bg-[rgba(79,184,178,0.14)] px-3 py-1.5 text-xs font-semibold text-[var(--lagoon-deep)] no-underline"
                    >
                      Admin
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : null}

        {!isLoading && !error && !data?.menus.length ? (
          <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
            No menus yet. Create your first menu for this restaurant.
          </p>
        ) : null}
      </section>
    </main>
  )
}
