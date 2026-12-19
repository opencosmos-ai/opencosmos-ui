import { afterEach, describe, expect, it } from 'vitest'
import { parseDateInput, toDateKey } from './date-input'

const key = (text: string) => {
  const result = parseDateInput(text)
  return result.status === 'valid' ? toDateKey(result.date) : result.status
}

describe('parseDateInput', () => {
  it('reads the ways people write a date, month first when it is all numbers', () => {
    for (const text of [
      '3/15/2030',
      '03/15/2030',
      '3-15-2030',
      '3.15.2030',
      'Mar 15, 2030',
      'Mar 15 2030',
      'mar. 15, 2030',
      'March 15, 2030',
      'Mar 15th, 2030',
      '15 March 2030',
      '2030-03-15',
      '  Mar  15 ,  2030 ',
    ]) {
      expect(key(text), text).toBe('2030-03-15')
    }
    expect(key('Sept 7th, 2030')).toBe('2030-09-07')
    expect(key('September 7, 2030')).toBe('2030-09-07')
    expect(key('Feb 29, 2028')).toBe('2028-02-29')
  })

  it('treats blank text as empty, not invalid', () => {
    expect(parseDateInput('')).toEqual({ status: 'empty' })
    expect(parseDateInput('   ')).toEqual({ status: 'empty' })
  })

  it('refuses a date that is not on the calendar instead of rolling it forward', () => {
    for (const text of ['Feb 30, 2030', '2/30/2030', 'Feb 29, 2027', 'Apr 31, 2030', '2030-03-32', '13/1/2030', '0/10/2030', '3/0/2030']) {
      const result = parseDateInput(text)
      expect(result.status, text).toBe('invalid')
      expect(result.status === 'invalid' && result.reason, text).toBe('nonexistent')
    }
  })

  it('says what is wrong with an impossible date', () => {
    const feb30 = parseDateInput('Feb 30, 2030')
    expect(feb30.status === 'invalid' && feb30.message).toBe('February 2030 has 28 days, so there is no Feb 30.')
    const month13 = parseDateInput('13/1/2030')
    expect(month13.status === 'invalid' && month13.message).toMatch(/no month 13/)
  })

  it('refuses unfinished or ambiguous text with a hint at the format', () => {
    for (const text of ['Mar', 'Mar 15', '3/15', 'Ma 15, 2030', 'Marchy 15, 2030', 'tomorrow', '15/15/15/15']) {
      const result = parseDateInput(text)
      expect(result.status === 'invalid' && result.reason, text).toBe('format')
    }
    const twoDigit = parseDateInput('3/15/30')
    expect(twoDigit.status === 'invalid' && twoDigit.message).toMatch(/year in full/)
  })

  describe('in every time zone', () => {
    const original = process.env.TZ
    afterEach(() => {
      process.env.TZ = original
    })

    // Zones a day either side of UTC, a half-hour offset, and one whose
    // daylight-saving change once fell at midnight.
    for (const zone of ['America/Los_Angeles', 'Pacific/Kiritimati', 'Pacific/Pago_Pago', 'Asia/Kolkata', 'America/Sao_Paulo', 'UTC']) {
      it(`lands on the typed day at local midnight in ${zone}`, () => {
        process.env.TZ = zone
        for (const text of ['3/15/2030', 'Sept 7th, 2030', '2030-11-02']) {
          const result = parseDateInput(text)
          expect(result.status).toBe('valid')
          if (result.status !== 'valid') continue
          expect(result.date.getHours(), `${text} in ${zone}`).toBe(0)
          expect(toDateKey(result.date)).toBe(
            { '3/15/2030': '2030-03-15', 'Sept 7th, 2030': '2030-09-07', '2030-11-02': '2030-11-02' }[text]
          )
        }
      })
    }
  })
})
