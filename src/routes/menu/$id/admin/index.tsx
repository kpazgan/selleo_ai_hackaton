import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { getMenuAdminDataFn, verifyMenuPasswordFn } from '#/lib/server-fns'

export const Route = createFileRoute('/menu/$id/admin/')({
  component: MenuAdminPage,
})

type AdminSnapshot = {
  menu: {
    id: string
    name: string
    managerEmail: string
    restaurantName: string
  }
  items: Array<unknown>
}

function MenuAdminPage() {
  const { id } = Route.useParams()
  const storageKey = `menu-admin:${id}:password`

  const [password, setPassword] = useState('')
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const existingPassword = window.localStorage.getItem(storageKey)
    if (existingPassword) {
      setPassword(existingPassword)
      verifyMenuPasswordFn({
        data: {
          menuId: id,
          password: existingPassword,
        },
      })
        .then((valid) => {
          if (valid) {
            return getMenuAdminDataFn({
              data: {
                menuId: id,
                password: existingPassword,
              },
            }).then((result) => {
              setSnapshot(result as AdminSnapshot)
              setIsUnlocked(true)
            })
          }

          window.localStorage.removeItem(storageKey)
          return undefined
        })
        .catch(() => {
          window.localStorage.removeItem(storageKey)
        })
    }
  }, [id, storageKey])

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setIsSubmitting(true)
    setError(null)

    try {
      const result = await getMenuAdminDataFn({
        data: {
          menuId: id,
          password,
        },
      })

      setSnapshot(result as AdminSnapshot)
      setIsUnlocked(true)
      window.localStorage.setItem(storageKey, password)
    } catch (unlockError) {
      setError(unlockError instanceof Error ? unlockError.message : 'Failed to unlock menu admin')
      setIsUnlocked(false)
      setSnapshot(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell mx-auto max-w-3xl rounded-3xl p-6 sm:p-8">
        <p className="island-kicker mb-2">Menu Admin</p>
        <h1 className="display-title mt-0 mb-2 text-4xl font-bold text-[var(--sea-ink)]">Password Gate</h1>

        {!isUnlocked ? (
          <form className="mt-6 grid gap-4" onSubmit={unlock}>
            <label className="grid gap-1.5 text-sm font-semibold text-[var(--sea-ink)]">
              Menu password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[var(--sea-ink)] outline-none focus:border-[rgba(50,143,151,0.5)]"
                required
              />
            </label>

            {error ? (
              <p className="m-0 rounded-lg border border-[rgba(190,59,59,0.3)] bg-[rgba(190,59,59,0.08)] px-3 py-2 text-sm text-[rgb(136,43,43)]">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-full border border-[rgba(50,143,151,0.35)] bg-[rgba(79,184,178,0.18)] px-4 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isSubmitting ? 'Checking...' : 'Unlock Admin'}
            </button>
          </form>
        ) : (
          <>
            <p className="mb-6 text-sm text-[var(--sea-ink-soft)]">
              <strong>{snapshot?.menu.restaurantName}</strong> · {snapshot?.menu.name} · {snapshot?.menu.managerEmail}
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <Link
                to="/menu/$id/admin/items"
                params={{ id }}
                search={{ password }}
                className="rounded-2xl border border-[rgba(50,143,151,0.35)] bg-[rgba(79,184,178,0.14)] p-4 text-sm font-semibold text-[var(--lagoon-deep)] no-underline"
              >
                Manage Items
              </Link>
              <Link
                to="/menu/$id/admin/settings"
                params={{ id }}
                search={{ password }}
                className="rounded-2xl border border-[var(--line)] bg-white/50 p-4 text-sm font-semibold text-[var(--sea-ink)] no-underline"
              >
                Menu Settings
              </Link>
              <Link
                to="/menu/$id/qr"
                params={{ id }}
                className="rounded-2xl border border-[var(--line)] bg-white/50 p-4 text-sm font-semibold text-[var(--sea-ink)] no-underline"
              >
                QR & Print
              </Link>
            </div>

            <button
              type="button"
              onClick={() => {
                window.localStorage.removeItem(storageKey)
                setPassword('')
                setIsUnlocked(false)
                setSnapshot(null)
              }}
              className="mt-5 rounded-full border border-[var(--line)] bg-white/55 px-4 py-2 text-xs font-semibold text-[var(--sea-ink)]"
            >
              Lock and Clear Password
            </button>
          </>
        )}
      </section>
    </main>
  )
}
