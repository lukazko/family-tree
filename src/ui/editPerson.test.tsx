// Story 006: editing a person, seen from the outside.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Person } from '../model/types'
import { PersonForm, type FormTask } from './PersonForm'
import { PersonPanel } from './PersonPanel'
import { editedShown, initialShown, savedShown, sourceText } from './shown'
import { strings } from './strings'
import { noActions } from './testActions'

const hostile = '"><img src=x onerror=alert(1)>'
const person: Person = { id: 'a', firstName: hostile, birth: { date: '1915-04-02' }, notes: hostile }

const form = (task: FormTask) =>
  renderToStaticMarkup(
    <PersonForm task={task} busy={false} onSubmit={() => Promise.resolve(undefined)} onCancel={() => {}} />,
  )

describe('edit form', () => {
  it('starts with the data of the person, dates the Czech way, and shows them only as text', () => {
    const html = form({ kind: 'edit', person })

    expect(html).toContain(`>${strings.form.editTitle}</h2>`)
    expect(html).toContain('value="2. 4. 1915"')
    expect(html).toContain(strings.form.save)
    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img')
  })

  it('asks for a name only from somebody who has one', () => {
    expect(form({ kind: 'edit', person })).toContain(strings.form.nameHint)
    expect(form({ kind: 'edit', person: { id: 'b' } })).not.toContain(strings.form.nameHint)
  })
})

describe('detail of a person', () => {
  it('offers editing and deleting', () => {
    const data = { version: 1 as const, persons: [person], unions: [] }
    const html = renderToStaticMarkup(
      <PersonPanel data={data} selection={{ id: 'a' }} onSelect={() => {}} onClose={() => {}} actions={noActions} />,
    ).replace(/<svg.*?<\/svg>/g, '')

    for (const label of [strings.editPerson, strings.deletePerson]) {
      expect(html).toContain(`aria-disabled="false">${label}</button>`)
    }
  })
})

describe('after an edit', () => {
  it('is unsaved and the sample is called edited, even after saving', () => {
    const edited = editedShown(initialShown, initialShown.data)

    expect(edited).toMatchObject({ unsaved: true, id: initialShown.id, state: initialShown.state })
    expect(sourceText(savedShown(edited))).toBe(strings.editedSampleNotice)
  })
})
