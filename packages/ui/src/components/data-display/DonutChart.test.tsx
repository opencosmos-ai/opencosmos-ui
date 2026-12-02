import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { DonutChart } from './DonutChart'

describe('DonutChart', () => {
  it('renders a meter with the numeric value beside the ring by default', () => {
    render(<DonutChart value={73} max={100} label="Stress score" variant="warning" />)
    const meter = screen.getByRole('meter', { name: 'Stress score' })
    expect(meter).toHaveAttribute('aria-valuenow', '73')
    expect(meter).toHaveAttribute('aria-valuemin', '0')
    expect(meter).toHaveAttribute('aria-valuemax', '100')
    expect(screen.getByText('73')).toBeInTheDocument()
  })

  it('hides the numeric value when showValue is false', () => {
    render(<DonutChart value={42} max={100} showValue={false} label="Stress" />)
    expect(screen.getByRole('meter', { name: 'Stress' })).toBeInTheDocument()
    expect(screen.queryByText('42')).not.toBeInTheDocument()
  })

  it('supports custom value formatting and right-side placement', () => {
    render(
      <DonutChart
        value={3.29}
        max={5}
        valuePosition="right"
        formatValue={(v) => v.toFixed(2)}
        label="Rating"
        variant="info"
      />,
    )
    expect(screen.getByText('3.29')).toBeInTheDocument()
  })

  it('applies the semantic color token to the active arc', () => {
    const { container } = render(<DonutChart value={80} max={100} variant="error" label="High stress" />)
    const circles = container.querySelectorAll('circle')
    expect(circles).toHaveLength(2)
    expect(circles[1].getAttribute('stroke')).toContain('--color-error')
  })

  it('omits the active arc when value is at or below min', () => {
    const { container } = render(<DonutChart value={0} max={100} label="Empty" />)
    expect(container.querySelectorAll('circle')).toHaveLength(1)
  })
})
