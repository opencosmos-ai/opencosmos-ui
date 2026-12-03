import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Badge } from './Badge'

describe('Badge', () => {
  it('renders with default variant', () => {
    render(<Badge>Active</Badge>)
    expect(screen.getByText('Active')).toBeInTheDocument()
    expect(screen.getByText('Active')).toHaveClass('bg-primary')
  })

  it('renders different variants', () => {
    const { rerender } = render(<Badge variant="secondary">Secondary</Badge>)
    expect(screen.getByText('Secondary')).toHaveClass('bg-secondary')

    rerender(<Badge variant="destructive">Destructive</Badge>)
    expect(screen.getByText('Destructive')).toHaveClass('bg-destructive')

    rerender(<Badge variant="outline">Outline</Badge>)
    expect(screen.getByText('Outline')).toHaveClass('text-foreground')

    rerender(<Badge variant="success">Success</Badge>)
    expect(screen.getByText('Success')).toHaveClass('bg-success')
  })

  it('renders dot indicator when dot prop is true', () => {
    render(<Badge dot>Status</Badge>)
    const dot = screen.getByText('Status').querySelector('[aria-hidden="true"]')
    expect(dot).toBeInTheDocument()
    expect(dot).toHaveClass('animate-pulse')
  })

  it('does not render dot when dot prop is false', () => {
    render(<Badge>No Dot</Badge>)
    const dot = screen.getByText('No Dot').querySelector('[aria-hidden="true"]')
    expect(dot).not.toBeInTheDocument()
  })

  it('applies custom className', () => {
    render(<Badge className="custom-badge">Styled</Badge>)
    expect(screen.getByText('Styled')).toHaveClass('custom-badge')
  })
  it('soft appearance keeps the variant colour as text, outline and tint', () => {
    render(<Badge variant="info" appearance="soft">2 days</Badge>)
    const chip = screen.getByText('2 days')
    expect(chip).toHaveClass('text-info', 'border-info/40', 'bg-info/10')
    expect(chip).not.toHaveClass('bg-info')
    expect(chip.style.color).toContain('--color-info')
    expect(chip.style.backgroundColor).toContain('color-mix')
  })

  it('solid stays the default appearance', () => {
    render(<Badge variant="warning">Solid</Badge>)
    expect(screen.getByText('Solid')).toHaveClass('bg-warning')
    expect(screen.getByText('Solid')).not.toHaveClass('bg-warning/10')
  })

  it('caution and serious are variants, solid and soft', () => {
    const { rerender } = render(<Badge variant="caution">Level</Badge>)
    expect(screen.getByText('Level')).toHaveClass('bg-caution')

    rerender(<Badge variant="serious" appearance="soft">Level</Badge>)
    expect(screen.getByText('Level')).toHaveClass('text-serious', 'bg-serious/10')
    expect(screen.getByText('Level').style.color).toContain('--color-serious')
  })

  it('is a pill in the body font by default', () => {
    render(<Badge>Pill</Badge>)
    const badge = screen.getByText('Pill')
    expect(badge).toHaveClass('rounded-full', 'font-semibold')
    expect(badge.style.borderRadius).toBe('9999px')
    expect(badge.style.fontFamily).toBe('')
  })

  it('a tag is square and in the code font', () => {
    render(<Badge shape="tag">Kind</Badge>)
    const badge = screen.getByText('Kind')
    expect(badge).toHaveClass('rounded-sm', 'font-mono')
    expect(badge).not.toHaveClass('rounded-full')
    expect(badge.style.borderRadius).toContain('--radius-sm')
    // The stack is there for apps that don't define --font-mono
    expect(badge.style.fontFamily).toContain('monospace')
  })

  it('mono sets the code font on a pill, and can be turned off on a tag', () => {
    const { rerender } = render(<Badge mono>Either</Badge>)
    expect(screen.getByText('Either')).toHaveClass('rounded-full', 'font-mono')

    rerender(<Badge shape="tag" mono={false}>Either</Badge>)
    expect(screen.getByText('Either')).toHaveClass('rounded-sm', 'font-semibold')
    expect(screen.getByText('Either').style.fontFamily).toBe('')
  })

  it('color draws a soft badge in that tag color, whatever the variant', () => {
    render(<Badge shape="tag" color="rose" variant="success">Kind</Badge>)
    const badge = screen.getByText('Kind')
    expect(badge.style.color).toBe('var(--color-tag-rose)')
    expect(badge.style.backgroundColor).toContain('--color-tag-rose')
    expect(badge).not.toHaveClass('bg-success')
    expect(badge).not.toHaveAttribute('color')
  })

  it('soft has no effect on the outline variant', () => {
    render(<Badge variant="outline" appearance="soft">Plain</Badge>)
    expect(screen.getByText('Plain')).toHaveClass('text-foreground')
  })
})
