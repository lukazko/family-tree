import type { ParentOption, ParentType } from '../model/addRelative'
import { fullName } from '../model/format'
import { strings } from './strings'

/** Why a parent of the type cannot be added. */
export function reasonText(option: Extract<ParentOption, { allowed: false }>, type: ParentType): string {
  return option.reason === 'twoParents'
    ? strings.twoParents[type]
    : strings.parentHasTwoPartners(fullName(option.parent, strings.unknownName))
}
