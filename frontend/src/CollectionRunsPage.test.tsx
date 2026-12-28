import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import CollectionRunsPage from './CollectionRunsPage.tsx'
import { forgetCsrfToken } from './api.ts'
import { present, render, screen, within } from './ui/testing.ts'

const RUN = {
  id: 3, handleId: 7, handleName: '@NBA', brandId: 1, brandName: 'NBA', platform: 'youtube', platformName: 'YouTube',
  kind: 'MANUAL', status: 'COMPLETED', trackingWindowDays: 14, overrideDays: null, cost: 4, postsCollected: 3,
  dueAt: '2026-01-01T00:00:00Z', startedAt: '2026-01-01T00:00:00Z', endedAt: '2026-01-01T00:00:01Z',
}
const QUEUED = {
  ...RUN, id: 4, status: 'QUEUED', trackingWindowDays: 100, overrideDays: 100, cost: null, postsCollected: null,
  startedAt: null, endedAt: null,
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function serveRuns(runs: { queued: unknown[], recent: unknown[] }) {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url === '/api/collection-runs') return json(runs)
    if (url === '/api/platforms') return json([{ key: 'youtube', name: 'YouTube', enabled: true }])
    return new Response(null, { status: 404 })
  }))
}

beforeEach(() => {
  forgetCsrfToken()
  serveRuns({ queued: [QUEUED], recent: [RUN] })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test('the screen shows the queue and the recent runs, each with its Handle, Brand and Platform', async () => {
  render(<CollectionRunsPage />)

  const queue = await screen.findByRole('table', { name: 'Queue' })
  const waiting = present(within(queue).getByText('Queued').closest('tr'))
  expect(within(waiting).getByRole('link', { name: '@NBA' })).toHaveAttribute('href', '/handles/7')
  expect(within(waiting).getByText('100 days (Override)')).toBeInTheDocument()
  const recent = screen.getByRole('table', { name: 'Recent runs' })
  const ended = present(within(recent).getByText('Completed').closest('tr'))
  expect(within(ended).getByRole('link', { name: 'NBA' })).toHaveAttribute('href', '/brands/1')
  expect(within(ended).getByText('YouTube')).toBeInTheDocument()
  expect(within(ended).getByText('Manual')).toBeInTheDocument()
  expect(within(ended).getByText('4')).toBeInTheDocument()
  expect(await screen.findByRole('button', { name: 'Start Manual Run for a whole Platform' })).toBeInTheDocument()
})

test('with no runs the screen says the queue is empty and no Collection Runs have started', async () => {
  serveRuns({ queued: [], recent: [] })

  render(<CollectionRunsPage />)

  expect(await screen.findByText('No Collection Runs yet.')).toBeInTheDocument()
  expect(screen.getByText('No runs are waiting.')).toBeInTheDocument()
  expect(screen.queryByText(/^\d+ runs? (is|are) waiting\.$/)).not.toBeInTheDocument()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})

test('with one run queued the screen says one run is waiting', async () => {
  serveRuns({ queued: [QUEUED], recent: [RUN] })

  render(<CollectionRunsPage />)

  expect(await screen.findByText('1 run is waiting.')).toBeInTheDocument()
  expect(screen.getByRole('table', { name: 'Queue' })).toBeInTheDocument()
})

test('with three runs queued the screen says three runs are waiting', async () => {
  serveRuns({ queued: [QUEUED, { ...QUEUED, id: 5 }, { ...QUEUED, id: 6 }], recent: [RUN] })

  render(<CollectionRunsPage />)

  expect(await screen.findByText('3 runs are waiting.')).toBeInTheDocument()
  expect(screen.getByRole('table', { name: 'Queue' })).toBeInTheDocument()
})
