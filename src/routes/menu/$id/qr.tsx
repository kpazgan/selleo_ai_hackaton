import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import QRCode from 'react-qr-code'
import { getMenuQrFn } from '#/lib/server-fns'

type QrPayload = {
  menu: {
    name: string
    restaurantName: string
  }
  menuUrl: string
  printableSvg: string
}

export const Route = createFileRoute('/menu/$id/qr')({
  component: MenuQrPage,
})

function MenuQrPage() {
  const { id } = Route.useParams()
  const [data, setData] = useState<QrPayload | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    getMenuQrFn({
      data: {
        id,
        baseUrl: typeof window !== 'undefined' ? window.location.origin : undefined,
      },
    })
      .then((result) => {
        if (!cancelled) {
          setData(result as QrPayload)
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(requestError instanceof Error ? requestError.message : 'Failed to load QR')
        }
      })

    return () => {
      cancelled = true
    }
  }, [id])

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell mx-auto max-w-3xl rounded-3xl p-6 sm:p-8">
        <p className="island-kicker mb-2">Printable QR</p>
        <h1 className="display-title mt-0 mb-2 text-4xl font-bold text-[var(--sea-ink)]">Menu QR Code</h1>
        <p className="mt-0 mb-6 text-sm text-[var(--sea-ink-soft)]">
          Print this code and place it on tables. Visitors open the public menu directly.
        </p>

        {error ? (
          <p className="m-0 rounded-lg border border-[rgba(190,59,59,0.3)] bg-[rgba(190,59,59,0.08)] px-3 py-2 text-sm text-[rgb(136,43,43)]">
            {error}
          </p>
        ) : null}

        {data ? (
          <div className="grid gap-6 sm:grid-cols-[240px_1fr] sm:items-center">
            <div className="rounded-2xl border border-[var(--line)] bg-white p-4">
              <QRCode value={data.menuUrl} size={200} />
            </div>
            <div>
              <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{data.menu.restaurantName}</p>
              <h2 className="mt-1 mb-3 text-2xl font-semibold text-[var(--sea-ink)]">{data.menu.name}</h2>
              <p className="mt-0 mb-3 text-xs text-[var(--sea-ink-soft)]">URL: {data.menuUrl}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-full border border-[rgba(50,143,151,0.35)] bg-[rgba(79,184,178,0.14)] px-4 py-2 text-xs font-semibold text-[var(--lagoon-deep)]"
                >
                  Print
                </button>
                <a
                  href={`data:image/svg+xml;utf8,${encodeURIComponent(data.printableSvg)}`}
                  download={`menu-${id}-qr.svg`}
                  className="rounded-full border border-[var(--line)] bg-white/55 px-4 py-2 text-xs font-semibold text-[var(--sea-ink)] no-underline"
                >
                  Download SVG
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  )
}
