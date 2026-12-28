import { afterEach, beforeEach, expect, test } from 'vitest'
import { ConnectDone } from './ConnectDone.tsx'
import { rememberConnectLink } from './connectLink.ts'
import { render, screen } from './ui/testing.ts'

beforeEach(() => {
  rememberConnectLink('link-token-1')
})

afterEach(() => {
  window.sessionStorage.clear()
})

test('says which accounts were connected', () => {
  render(<ConnectDone done={{ platformName: 'YouTube', connected: ['@nba'] }} />)

  expect(screen.getByRole('heading', { level: 1, name: 'YouTube accounts connected' })).toBeInTheDocument()
  expect(screen.getByRole('listitem')).toHaveTextContent('@nba')
})

test('links back to the Connect Link this tab opened, to connect another Platform', () => {
  render(<ConnectDone done={{ platformName: 'YouTube', connected: ['@nba'] }} />)

  expect(screen.getByRole('link', { name: 'Connect accounts on another Platform' }))
    .toHaveAttribute('href', '/connect/link-token-1')
})

test('without a Connect Link opened in this tab there is no link back', () => {
  window.sessionStorage.clear()

  render(<ConnectDone done={{ platformName: 'YouTube', connected: ['@nba'] }} />)

  expect(screen.getByRole('heading', { level: 1, name: 'YouTube accounts connected' })).toBeInTheDocument()
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
})

test('connecting nothing says nothing was connected', () => {
  render(<ConnectDone done={{ platformName: 'YouTube', connected: [] }} />)

  expect(screen.getByRole('heading', { level: 1, name: 'Nothing was connected' })).toBeInTheDocument()
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
})

test('account names are text only, never HTML', () => {
  const { container } = render(<ConnectDone done={{ platformName: 'YouTube', connected: ['<img src=x>'] }} />)

  expect(screen.getByText('<img src=x>')).toBeInTheDocument()
  expect(container.querySelector('img')).toBeNull()
})

test('connecting nothing says no account was picked', () => {
  render(<ConnectDone done={{ platformName: 'YouTube', connected: [] }} />)

  expect(screen.getByText('You picked no account. Close this page, or go back to pick one.')).toBeInTheDocument()
})

test('connecting an account does not say no account was picked', () => {
  render(<ConnectDone done={{ platformName: 'YouTube', connected: ['@nba'] }} />)

  expect(screen.queryByText(/You picked no account/)).not.toBeInTheDocument()
})

test('connecting nothing still links back to the Connect Link, to go back and pick one', () => {
  render(<ConnectDone done={{ platformName: 'YouTube', connected: [] }} />)

  expect(screen.getByRole('link', { name: 'Connect accounts on another Platform' }))
    .toHaveAttribute('href', '/connect/link-token-1')
})
