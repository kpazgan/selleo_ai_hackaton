import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { createMenuFn } from '#/lib/server-fns'

export const Route = createFileRoute('/restaurant/$id/menu/new')({
  component: NewMenuPage,
})

function NewMenuPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()

  const [name, setName] = useState('Main Menu')
  const [managerEmail, setManagerEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const result = await createMenuFn({
        data: {
          restaurantId: id,
          name,
          managerEmail,
          password,
        },
      })

      await navigate({
        to: '/menu/$id/admin',
        params: { id: result.id },
      })
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to create menu')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell mx-auto max-w-2xl rounded-3xl p-6 sm:p-8">
        <p className="island-kicker mb-2">Step 2</p>
        <h1 className="display-title mb-2 text-4xl font-bold text-[var(--sea-ink)]">Create Menu</h1>
        <p className="mt-0 mb-6 text-sm text-[var(--sea-ink-soft)]">
          Password protects editing only. Public menu pages stay open for QR visitors.
        </p>

        <form className="grid gap-4" onSubmit={onSubmit}>
          <label className="grid gap-1.5 text-sm font-semibold text-[var(--sea-ink)]">
            Menu name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[var(--sea-ink)] outline-none focus:border-[rgba(50,143,151,0.5)]"
              placeholder="Dinner Menu"
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-[var(--sea-ink)]">
            Manager email
            <input
              type="email"
              value={managerEmail}
              onChange={(event) => setManagerEmail(event.target.value)}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[var(--sea-ink)] outline-none focus:border-[rgba(50,143,151,0.5)]"
              placeholder="manager@restaurant.com"
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-[var(--sea-ink)]">
            Menu password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[var(--sea-ink)] outline-none focus:border-[rgba(50,143,151,0.5)]"
              placeholder="At least 6 characters"
              minLength={6}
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
            className="mt-2 inline-flex items-center justify-center rounded-full border border-[rgba(50,143,151,0.35)] bg-[rgba(79,184,178,0.18)] px-4 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting ? 'Creating...' : 'Create Menu'}
          </button>
        </form>
      </section>
    </main>
  )
}
