import type { Place } from '../model/parse'
import { truncate } from '../model/format'
import { strings } from './strings'
import type { OpenError } from './treeState'

// Values taken from the file may be megabytes long.
const short = (value: string) => truncate(value, 80)

const text = strings.fileErrors

function placeText({ kind, name, position }: Place): string {
  if (name !== undefined) return text[kind](short(name))
  return kind === 'person' ? text.personAt(position) : text.unionAt(position)
}

const inBrackets = (place?: Place) => (place ? ` (${placeText(place)})` : '')

function reason(error: OpenError): string {
  switch (error.code) {
    case 'layout':
      return strings.layoutError
    case 'unsupportedVersion':
      return text.unsupportedVersion(short(error.version))
    case 'structure': {
      const field = error.field === undefined ? '' : `: ${text.field(error.field)}`
      return text.structure(field + inBrackets(error.place))
    }
    case 'unknownField':
      return text.unknownField(short(error.field), inBrackets(error.place))
    case 'duplicateField':
      return text.duplicateField(short(error.field))
    case 'duplicatePersonId':
      return text.duplicatePersonId(short(error.id), short(error.name))
    case 'duplicateUnionId':
      return text.duplicateUnionId(short(error.id))
    case 'missingPerson':
      return text.missingPerson(short(error.id), short(error.unionId))
    case 'childType':
      return text.childType(short(error.name), short(error.type))
    case 'repeatedInUnion':
    case 'parentsTwice':
    case 'ownAncestor':
    case 'thirdPartner':
    case 'partnerRing':
    case 'repeatedCouple':
    case 'partnerDescendant':
      return text[error.code](short(error.name))
    default:
      return text[error.code]
  }
}

export const errorMessage = (error: OpenError) => `${strings.openFailed} ${reason(error)}`
