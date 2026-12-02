import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Slider } from './Slider'

describe('Slider', () => {
  // The thumb has role="slider" and takes the focus, so a name on the element around it is never read out.
  it('names and describes the thumb, the element that takes the focus', () => {
    render(
      <>
        <p id="hint">From quiet to loud</p>
        <Slider aria-label="Volume" aria-describedby="hint" aria-valuetext="Half volume" defaultValue={[50]} />
      </>,
    )
    const thumb = screen.getByRole('slider', { name: 'Volume' })
    expect(thumb).toHaveAccessibleDescription('From quiet to loud')
    expect(thumb).toHaveAttribute('aria-valuetext', 'Half volume')
  })

  it('takes its name from another element with aria-labelledby', () => {
    render(
      <>
        <span id="speed">Speed</span>
        <Slider aria-labelledby="speed" defaultValue={[3]} max={10} />
      </>,
    )
    expect(screen.getByRole('slider', { name: 'Speed' })).toHaveAttribute('aria-valuenow', '3')
  })

  it('keeps every other prop on the slider itself', () => {
    const { container } = render(<Slider aria-label="Volume" data-testid="volume" className="custom" defaultValue={[50]} />)
    expect(screen.getByTestId('volume')).toHaveClass('custom')
    expect(container.querySelectorAll('[aria-label="Volume"]')).toHaveLength(1)
  })
})
