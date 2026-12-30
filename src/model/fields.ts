// Every field of the file format. A field missing here does not compile.
// The order of the keys is the order in a saved file.
import type { Child, FamilyData, LifeEvent, Person, Union } from './types'

export const FIELDS = {
  family: { version: true, persons: true, unions: true } satisfies Record<keyof FamilyData, true>,
  person: {
    id: true,
    firstName: true,
    lastName: true,
    birthSurname: true,
    sex: true,
    birth: true,
    death: true,
    occupation: true,
    notes: true,
  } satisfies Record<keyof Person, true>,
  event: { date: true, place: true } satisfies Record<keyof LifeEvent, true>,
  union: { id: true, partners: true, married: true, children: true } satisfies Record<keyof Union, true>,
  child: { id: true, type: true } satisfies Record<keyof Child, true>,
}
