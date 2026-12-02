import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Header } from './Header'

const navLinks = [{ label: 'Library', href: '/library' }]

describe('Header', () => {
  // The menu covers the window at z-100. The header holds the menu's only close button, so it has to sit above that.
  it('rises above the full-screen menu while the menu is open, whatever z-index its className sets', () => {
    render(<Header navLinks={navLinks} sticky={false} className="sticky top-0 z-40" />)
    const header = screen.getByRole('banner')
    expect(header.style.zIndex).toBe('')

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(Number(header.style.zIndex)).toBeGreaterThan(100)

    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(header.style.zIndex).toBe('')
  })
})
