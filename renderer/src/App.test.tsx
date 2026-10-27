import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from './App'

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(
    'safe-isb-settings',
    JSON.stringify({ wizardComplete: true, uiLang: 'en', engineReady: true }),
  )
})

describe('SAFE-ISB UI', () => {
  it('shows landing with Open Dashboard', () => {
    render(<App />)
    expect(screen.getByText('SAFE-ISB')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Open Dashboard/i })).toBeInTheDocument()
  })

  it('opens chat from landing', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Open Dashboard/i }))
    expect(screen.getByText(/Assalam-o-Alaikum/i)).toBeInTheDocument()
  })

  it('Quick Exit shows Notes', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Quick Exit/i }))
    expect(screen.getByText('Notes')).toBeInTheDocument()
  })
})

vi.stubGlobal('crypto', { randomUUID: () => 'test-uuid' })
