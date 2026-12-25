import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'

export const DEFAULT_FILE_NAME = 'rodokmen.json'

/** Hands the family to the browser as a downloaded file. The file is not encrypted. */
export function saveFamilyFile(data: FamilyData, fileName = DEFAULT_FILE_NAME): void {
  const url = URL.createObjectURL(new Blob([serializeFamily(data)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Later, so that the browser surely has started the download.
  setTimeout(() => URL.revokeObjectURL(url))
}
