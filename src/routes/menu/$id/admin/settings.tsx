import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { getMenuAdminDataFn, updateMenuSettingsFn } from '#/lib/server-fns'

export const Route = createFileRoute('/menu/$id/admin/settings')({
  validateSearch: (search: Record<string, unknown>) => ({
    password: typeof search.password === 'string' ? search.password : '',
  }),
  component: MenuSettingsAdminPage,
})

type Snapshot = {
  menu: {
    name: string
    managerEmail: string
    restaurantName: string
  }
}

function MenuSettingsAdminPage() {
  const { id } = Route.useParams()
  const { password } = Route.useSearch()

  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [name, setName] = useState('')
  const [managerEmail, setManagerEmail] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!password) {
      setError('Missing password in URL search. Return to admin and unlock again.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    getMenuAdminDataFn({
      data: {
        menuId: id,
        password,
      },
    })
      .then((result) => {
        const parsed = result as Snapshot
        setSnapshot(parsed)
        setName(parsed.menu.name)
        setManagerEmail(parsed.menu.managerEmail)
      })
      .catch((requestError) => {
        setError(requestError instanceof Error ? requestError.message : 'Failed to load settings')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [id, password])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!password) {
      return
    }

    setError(null)
    setSuccess(null)
    setIsSubmitting(true)

    try {
      await updateMenuSettingsFn({
        data: {
          menuId: id,
          password,
          name,
          managerEmail,
          nextPassword: nextPassword || undefined,
        },
      })
      setSuccess('Menu settings updated')
      setNextPassword('')
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to update settings')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell mx-auto max-w-2xl rounded-3xl p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="island-kicker mb-2">Admin · Settings</p>
            <h1 className="display-title m-0 text-4xl font-bold text-[var(--sea-ink)]">Menu Settings</h1>
          </div>
          <Link
            to="/menu/$id/admin"
            params={{ id }}
            className="rounded-full border border-[var(--line)] bg-white/55 px-4 py-2 text-xs font-semibold text-[var(--sea-ink)] no-underline"
          >
            Back to Admin
          </Link>
        </div>

        {snapshot ? (
          <p className="mt-0 mb-5 text-sm text-[var(--sea-ink-soft)]">
            {snapshot.menu.restaurantName} · {snapshot.menu.name}
          </p>
        ) : null}

        {error ? (
          <p className="mb-4 rounded-lg border border-[rgba(190,59,59,0.3)] bg-[rgba(190,59,59,0.08)] px-3 py-2 text-sm text-[rgb(136,43,43)]">
            {error}
          </p>
        ) : null}

        {success ? (
          <p className="mb-4 rounded-lg border border-[rgba(47,106,74,0.35)] bg-[rgba(47,106,74,0.08)] px-3 py-2 text-sm text-[rgb(36,99,66)]">
            {success}
          </p>
        ) : null}

        <form className="grid gap-4" onSubmit={onSubmit}>
          <label className="grid gap-1.5 text-sm font-semibold text-[var(--sea-ink)]">
            Menu name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[var(--sea-ink)]"
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-[var(--sea-ink)]">
            Manager email
            <input
              type="email"
              value={managerEmail}
              onChange={(event) => setManagerEmail(event.target.value)}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[var(--sea-ink)]"
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-[var(--sea-ink)]">
            New password (optional)
            <input
              type="password"
              minLength={6}
              value={nextPassword}
              onChange={(event) => setNextPassword(event.target.value)}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[var(--sea-ink)]"
              placeholder="Leave empty to keep current password"
            />
          </label>

          <button
            type="submit"
            disabled={isLoading || isSubmitting || !password}
            className="inline-flex items-center justify-center rounded-full border border-[rgba(50,143,151,0.35)] bg-[rgba(79,184,178,0.18)] px-4 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </section>
    </main>
  )
}
