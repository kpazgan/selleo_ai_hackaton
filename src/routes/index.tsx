import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { getLandingDataFn } from '#/lib/server-fns'

type RestaurantRow = {
  id: string
  name: string
  createdAt: string | number | Date
}

export const Route = createFileRoute('/')({
  component: HomePage,
})

import { createFileRoute } from '@tanstack/react-router'

function formatDate(value: string | number | Date) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Recently'
  }
  return date.toLocaleDateString()
}

function HomePage() {
  const [restaurants, setRestaurants] = useState<RestaurantRow[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    getLandingDataFn()
      .then((result) => {
        if (!cancelled) {
          setRestaurants(result.restaurants as RestaurantRow[])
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
  }, [])

  return (
    <main className="page-wrap px-4 pb-10 pt-12">
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.32),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.2),transparent_66%)]" />
        <p className="island-kicker mb-3">Restaurant Menu Builder</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.04] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          Build photo menus. Share instantly with QR.
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          Create restaurants, manage multiple menus, upload dish photos, and publish a public
          menu page with printable QR codes.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/restaurant/new"
            className="rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-5 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] no-underline transition hover:-translate-y-0.5 hover:bg-[rgba(79,184,178,0.24)]"
          >
            Create Restaurant
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Multi-menu per restaurant', 'Lunch, dinner, seasonal or language-specific versions.'],
          ['Password-protected admin', 'Each menu has its own email + password credentials.'],
          ['Photo-first items', 'Upload photos to RustFS-compatible storage with optimization.'],
          ['Public QR links', 'Anyone with a QR can open the menu instantly.'],
        ].map(([title, desc], index) => (
          <article
            key={title}
            className="island-shell feature-card rise-in rounded-2xl p-5"
            style={{ animationDelay: `${index * 90 + 80}ms` }}
          >
            <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">{title}</h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{desc}</p>
          </article>
        ))}
      </section>

      <section className="island-shell mt-8 rounded-2xl p-6">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="island-kicker mb-1">Existing Restaurants</p>
            <h2 className="m-0 text-2xl font-semibold text-[var(--sea-ink)]">Quick Access</h2>
          </div>
          <Link
            to="/restaurant/new"
            className="rounded-full border border-[var(--line)] bg-white/50 px-4 py-2 text-sm font-semibold text-[var(--sea-ink)] no-underline hover:border-[rgba(23,58,64,0.35)]"
          >
            Add New
          </Link>
        </div>

        {isLoading ? (
          <p className="m-0 text-sm text-[var(--sea-ink-soft)]">Loading restaurants...</p>
        ) : restaurants.length ? (
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
            {restaurants.map((restaurant) => (
              <li key={restaurant.id}>
                <Link
                  to="/restaurant/$id"
                  params={{ id: restaurant.id }}
                  className="block rounded-xl border border-[var(--line)] bg-[color-mix(in_oklab,var(--surface)_84%,white_16%)] p-4 no-underline transition hover:-translate-y-0.5 hover:border-[rgba(50,143,151,0.36)]"
                >
                  <p className="m-0 text-base font-semibold text-[var(--sea-ink)]">{restaurant.name}</p>
                  <p className="mt-1 mb-0 text-xs text-[var(--sea-ink-soft)]">
                    Created {formatDate(restaurant.createdAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
            No restaurants yet. Create your first one to start building menus.
          </p>
        )}
      </section>
    </main>
  )
}
