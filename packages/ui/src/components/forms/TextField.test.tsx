import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TextField } from './TextField'

describe('TextField', () => {
  it('labels and describes its input without an id from the caller', () => {
    render(<TextField label="Email" helperText="We never share it" />)
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('We never share it')
  })

  it('gives two fields different ids, and keeps an id it is given', () => {
    render(<><TextField label="First" /><TextField label="Second" /><TextField label="Third" id="third" /></>)
    expect(screen.getByLabelText('First').id).not.toBe(screen.getByLabelText('Second').id)
    expect(screen.getByLabelText('Third').id).toBe('third')
  })

  // An id made while rendering also differs between the server and the browser, which is a hydration error.
  it('keeps its id across re-renders', () => {
    const { rerender } = render(<TextField label="Email" />)
    const id = screen.getByLabelText('Email').id
    rerender(<TextField label="Email" error />)
    expect(screen.getByLabelText('Email').id).toBe(id)
  })
})
