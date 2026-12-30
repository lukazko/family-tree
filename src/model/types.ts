// Mirrors docs/ai/data-model.md (version 1).
export type Sex = 'M' | 'F'

export type ChildType = 'biological' | 'adopted' | 'step'

export interface LifeEvent {
  date?: string
  place?: string
}

export interface Person {
  id: string
  firstName?: string
  lastName?: string
  /** Family name at birth. */
  birthSurname?: string
  sex?: Sex
  birth?: LifeEvent
  death?: LifeEvent
  occupation?: string
  notes?: string
}

export interface Child {
  id: string
  type: ChildType
}

export interface Union {
  id: string
  /** One partner means that the other parent is unknown. */
  partners: [string] | [string, string]
  married?: string
  children: Child[]
}

export interface FamilyData {
  version: 1
  persons: Person[]
  unions: Union[]
}
