import { render, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ThemeProvider } from './ThemeProvider'

const root = document.documentElement

describe('ThemeProvider', () => {
  it('sets the tag and severity colors', async () => {
    render(<ThemeProvider defaultTheme="studio" defaultMode="dark">content</ThemeProvider>)
    await waitFor(() => expect(root.style.getPropertyValue('--color-tag-rose')).toMatch(/^#/))
    expect(root.style.getPropertyValue('--color-caution')).toMatch(/^#/)
    expect(root.style.getPropertyValue('--color-serious')).toMatch(/^#/)
  })

  it('sets no variable from itself, which would make it invalid', async () => {
    render(<ThemeProvider>content</ThemeProvider>)
    await waitFor(() => expect(root.style.getPropertyValue('--color-background')).not.toBe(''))
    const circular = Array.from(root.style).filter((name) => new RegExp(`var\\(\\s*${name}\\s*[,)]`).test(root.style.getPropertyValue(name)))
    expect(circular).toEqual([])
  })
})
