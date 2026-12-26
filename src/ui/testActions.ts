// For tests that only look at the detail of a person.
import type { PersonActions } from './PersonPanel'

export const noActions: PersonActions = {
  busy: false,
  onEdit: () => {},
  onDelete: () => {},
  onAddRelative: () => {},
  onRemoveParent: () => {},
  onDissolve: () => {},
  onEditMarriage: () => {},
  onChangeChildType: () => {},
}
