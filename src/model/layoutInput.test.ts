// Story 002, AC18: the layout library gets numbers and sizes, never anything taken from the data.
import ELK from 'elkjs/lib/elk.bundled.js'
import { describe, expect, it } from 'vitest'
import { layoutTree, type LayoutEngine } from './layout'
import { sampleFamily } from './sampleFamily'

describe('input of the layout library', () => {
  it('contains no ids, names or dates from the family data', async () => {
    let graph = ''
    const elk = new ELK()
    const engine: LayoutEngine = {
      layout: (input) => {
        graph = JSON.stringify(input)
        return elk.layout(input)
      },
    }
    await layoutTree(sampleFamily, engine)

    const values = [
      ...sampleFamily.persons.flatMap((p) => [p.id, p.firstName, p.lastName, p.birth?.date, p.death?.date]),
      ...sampleFamily.unions.flatMap((u) => [u.id, u.married]),
    ].filter((value): value is string => Boolean(value))

    expect(graph).not.toBe('')
    // Whole JSON strings only, so that a short value cannot match inside an unrelated number.
    expect(values.filter((value) => graph.includes(JSON.stringify(value)))).toEqual([])
  })
})
