import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { createRestaurantFn } from '#/lib/server-fns'

export const Route = createFileRoute('/restaurant/new')({
  component: NewRestaurantPage,
})

function NewRestaurantPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const result = await createRestaurantFn({
        data: { name },
      })

      await navigate({
        to: '/restaurant/$id',
        params: { id: result.id },
      })
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to create restaurant')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell mx-auto max-w-2xl rounded-3xl p-6 sm:p-8">
        <p className="island-kicker mb-2">Step 1</p>
        <h1 className="display-title mb-2 text-4xl font-bold text-[var(--sea-ink)]">Create Restaurant</h1>
        <p className="mt-0 mb-6 text-sm text-[var(--sea-ink-soft)]">
          This creates a workspace where you can manage multiple menus.
        </p>

        <form className="grid gap-4" onSubmit={onSubmit}>
          <label className="grid gap-1.5 text-sm font-semibold text-[var(--sea-ink)]">
            Restaurant name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[var(--sea-ink)] outline-none focus:border-[rgba(50,143,151,0.5)]"
              placeholder="Harbor Kitchen"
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
            {isSubmitting ? 'Creating...' : 'Create Restaurant'}
          </button>
        </form>
      </section>
    </main>
  )
}
