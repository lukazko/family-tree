import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { sampleFamily } from '../model/sampleFamily'
import { PersonPanel } from './PersonPanel'
import { noActions } from './testActions'

const nothing = () => {}
const render = (id: string) =>
  renderToStaticMarkup(
    <PersonPanel data={sampleFamily} selection={{ id }} onSelect={nothing} onClose={nothing} actions={noActions} />,
  )

// The visible text, one line per element.
const text = (id: string) =>
  render(id)
    .replace(/<!-- -->/g, '')
    .replace(/<svg.*?<\/svg>/g, '')
    // The buttons of the actions are the same for everybody.
    .replace(/<div class="person-actions">.*?<\/div>/, '')
    .replace(/<div class="section-actions">.*?<\/div>/g, '')
    // Nor are those for changing relationships here.
    .replace(/<button[^>]*class="relation-action"[^>]*>[^<]*<\/button>(<\/span>)?(<p [^>]*class="hint">[^<]*<\/p>)?/g, '')
    .replace(/<(\/?(h\d|p|div|dt|dd|li|ul|dl|section|aside|button))\b[^>]*>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

describe('PersonPanel', () => {
  it('shows the facts and relatives of Karel in order (AC5, AC6)', () => {
    expect(text('karel')).toEqual([
      'Zavřít detail',
      'Karel Vzorný',
      'Pohlaví',
      'muž',
      'Narození',
      '21. 7. 1913, Vzorov',
      'Úmrtí',
      '15. 1. 1988, Příkladov',
      'Povolání',
      'kovář',
      'Poznámky',
      'Vyučil se kovářem.',
      'Podruhé se oženil v roce 1948.',
      'Rodiče',
      'biologičtí',
      'Josef Vzorný asi 1890 – 1961',
      'Anežka Vzorná 1894 – 1970',
      'Sourozenci',
      'Božena Vzorná 1917 – 1999',
      'Františka Příkladná 1920 – 2007',
      'Václav Vzorný 1924 – 1995',
      'Partneři',
      'Marie Vzorná 1915 – 1946',
      'sňatek 1936',
      'Anna Vzorná 1921 – 2003',
      'sňatek 1948',
      'Děti',
      'Druhý rodič: Marie Vzorná',
      'Jan Vzorný 1937 – 2012',
      'Eliška Ukázková * 1940',
      'Vojtěch Vzorný 1943 – 2020',
      'Druhý rodič: Anna Vzorná',
      'Tomáš Vzorný * 1949',
      'Hana Vzorná * 1952',
    ])
  })

  it('labels adoption and half-siblings (AC7, AC8)', () => {
    expect(text('david').join('|')).toContain('biologičtí|Hana Vzorná * 1952|adoptivní|Vojtěch Vzorný')
    expect(text('petr').filter((line) => line === 'polorodý sourozenec')).toHaveLength(2)
    expect(text('jan').join('|')).toContain('Eva Vzorná * 1968|adopce')
  })

  it('names an unknown parent (AC9)', () => {
    expect(text('bozena').join('|')).toContain('Partneři|Děti|Druhý rodič neuveden|Alois Vzorný 1938 – 2001')
  })

  it('leaves out everything that is empty (AC10)', () => {
    expect(text('nodates')).toEqual([
      'Zavřít detail',
      'Sam Vymyšlený',
      'Rodiče',
      'Partneři',
      'Viktor Vzorný * 1978',
      'sňatek 2006',
      'Děti',
    ])
  })

  it('never shows raw or missing values for anyone (AC10)', () => {
    for (const { id } of sampleFamily.persons) {
      expect(text(id).join('\n'), id).not.toMatch(/undefined|null|about|\d{4}-\d{2}/)
    }
  })

  it('shows data looking like HTML or an address as plain text (AC11)', () => {
    const html = render('ota')

    expect(html).toContain('&lt;b&gt;Zkouška&lt;/b&gt;')
    expect(html).toContain('&lt;i&gt;tesař&lt;/i&gt;')
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt; www.example.com')
    expect(html).not.toMatch(/<(b|i|img|a)\b/)
  })

  it('shows a long name and long notes whole (AC12)', () => {
    const lines = text('alzbeta')

    expect(lines).toContain('Alžběta Kristýna Magdaléna Vzorná-Dlouhojmenná')
    expect(lines).toContain('Konec poznámky.')
  })

  it('draws the name of a relative and its cross in one bubble (016, R3)', () => {
    const bubbles = [...render('karel').matchAll(/<span class="bubble">(.*?)<\/button><\/span>/g)]

    // Two parents, two partners and five children.
    expect(bubbles).toHaveLength(9)
    for (const [, content] of bubbles) {
      expect(content).toMatch(/^<button type="button" class="relative">.*<\/button><button [^>]*>×$/)
    }
  })
})
