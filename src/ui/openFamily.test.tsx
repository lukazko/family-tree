// Story 004: opening a file and the messages about it.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { ParseError } from '../model/parse'
import { App } from './App'
import { errorMessage } from './errorMessage'
import { FileBar } from './FileBar'
import { takeFile } from './input'
import { LoadError } from './LoadError'
import { PersonPanel } from './PersonPanel'
import { strings } from './strings'
import { noActions } from './testActions'
import { openFamily, type OpenError } from './treeState'

const file = (value: unknown) => new Blob([JSON.stringify(value)])
const hostile = '<img src=x onerror=alert(1)>'

describe('openFamily', () => {
  const valid = { version: 1, persons: [{ id: 'a', firstName: hostile }], unions: [] }

  it('returns the data together with its layout', async () => {
    const opened = await openFamily(file(valid))

    expect(opened.ok && opened.tree.cards.map((card) => card.personId)).toEqual(['a'])
    if (!opened.ok) return
    const panel = renderToStaticMarkup(
      <PersonPanel data={opened.data} selection={{ id: 'a' }} onSelect={() => {}} onClose={() => {}} actions={noActions} />,
    )
    expect(panel).not.toContain('<img')
    expect(panel).toContain('&lt;img')
  })

  it('passes the fault of the file on', async () => {
    expect(await openFamily(file({}))).toEqual({ ok: false, error: { code: 'noVersion' } })
  })

  it('reports a failed layout', async () => {
    const opened = await openFamily(file(valid), () => Promise.reject(new Error('boom')))

    expect(opened).toEqual({ ok: false, error: { code: 'layout' } })
  })
})

describe('takeFile', () => {
  it('returns the chosen file and empties the field', () => {
    const chosen = {} as File
    const field = { files: [chosen], value: 'C:\\fakepath\\a.json' }

    expect(takeFile(field)).toBe(chosen)
    expect(field.value).toBe('')
  })

  it('returns nothing when the choice was cancelled', () => {
    expect(takeFile({ files: [], value: '' })).toBeUndefined()
    expect(takeFile({ files: null, value: '' })).toBeUndefined()
  })
})

describe('errorMessage', () => {
  const place = { kind: 'person', position: 3, name: 'Jan Novák' } as const
  const errors: OpenError[] = [
    { code: 'tooLarge' },
    { code: 'tooManyPersons' },
    { code: 'unreadable' },
    { code: 'notUtf8' },
    { code: 'notJson' },
    { code: 'layout' },
    { code: 'noVersion' },
    { code: 'unsupportedVersion', version: '2' },
    { code: 'structure' },
    { code: 'structure', place, field: 'birth.date' },
    { code: 'structure', place: { kind: 'union', position: 2 }, field: 'id' },
    { code: 'unknownField', field: 'lastname', place },
    { code: 'unknownField', field: 'title' },
    { code: 'noPersons' },
    { code: 'duplicatePersonId', id: 'p1', name: 'Jan' },
    { code: 'duplicateUnionId', id: 'u1' },
    { code: 'missingPerson', id: 'x', unionId: 'u1' },
    { code: 'childType', name: 'Jan', type: 'step' },
    ...(
      [
        'repeatedInUnion',
        'parentsTwice',
        'ownAncestor',
        'thirdPartner',
        'partnerRing',
        'repeatedCouple',
        'partnerDescendant',
      ] as const
    ).map((code): ParseError => ({ code, name: 'Jan' })),
  ]

  it.each(errors)('is a whole Czech sentence for $code', (error) => {
    const message = errorMessage(error)

    expect(message.startsWith(`${strings.openFailed} `)).toBe(true)
    expect(message.endsWith('.')).toBe(true)
    expect(message).not.toMatch(/undefined|null|\[object/)
  })

  it('says who and what is concerned', () => {
    expect(errorMessage({ code: 'unknownField', field: 'lastname', place })).toBe(
      'Soubor se nepodařilo otevřít. Soubor obsahuje neznámou položku „lastname“ (osoba „Jan Novák“).',
    )
    expect(errorMessage({ code: 'structure', place: { kind: 'union', position: 2 }, field: 'id' })).toBe(
      'Soubor se nepodařilo otevřít. Soubor nemá správnou strukturu: chybná položka „id“ (2. partnerství v seznamu).',
    )
  })

  it('shortens very long values from the file', () => {
    expect(errorMessage({ code: 'unknownField', field: 'x'.repeat(10_000) }).length).toBeLessThan(200)
  })
})

describe('file controls', () => {
  it('offers the buttons and says that saving encrypts', () => {
    const html = renderToStaticMarkup(
      <FileBar busy={false} onNew={() => {}} onOpen={() => {}} onSave={() => {}} onSavePlain={() => {}} onAdd={() => {}} />,
    )

    for (const text of [strings.openFile, strings.saveFile, strings.savePlain, strings.encryptedNotice]) {
      expect(html).toContain(text)
    }
    expect(html).toContain('type="file"')
    expect(html).toContain('accept=".rodokmen,.json,application/json"')
    expect(renderToStaticMarkup(<App />)).toContain(strings.encryptedNotice)
  })

  it('offers changing the password only when one is remembered', () => {
    const bar = (onChangePassword?: () => void) =>
      renderToStaticMarkup(
        <FileBar
          busy={false}
          onNew={() => {}}
          onOpen={() => {}}
          onSave={() => {}}
          onSavePlain={() => {}}
          onChangePassword={onChangePassword}
          onAdd={() => {}}
        />,
      )

    expect(bar()).not.toContain(strings.changePassword)
    expect(bar(() => {})).toContain(strings.changePassword)
    expect(renderToStaticMarkup(<App />)).not.toContain(strings.changePassword)
  })

  it('announces a fault and shows values from the file only as text', () => {
    const html = renderToStaticMarkup(<LoadError error={{ code: 'childType', name: hostile, type: hostile }} onClose={() => {}} />)

    expect(html).toContain('role="alert"')
    expect(html).toContain(strings.closeError)
    expect(html).not.toContain('<img')
  })
})
