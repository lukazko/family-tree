import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { decrypt, encrypt, type PasswordKey } from './crypto'

/** The name of the saved file, made from the name of the opened one if there is one. */
export function savedFileName(opened: string | undefined, extension: '.json' | '.rodokmen'): string {
  return (opened?.replace(/\.(json|rodokmen)$/i, '') || 'rodokmen') + extension
}

function download(content: Blob, fileName: string): void {
  const url = URL.createObjectURL(content)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Later, so that the browser surely has started the download.
  setTimeout(() => URL.revokeObjectURL(url))
}

/** Hands the family to the browser as a downloaded file that anybody can read. */
export function saveFamilyFile(data: FamilyData, opened?: string): void {
  download(new Blob([serializeFamily(data)], { type: 'application/json' }), savedFileName(opened, '.json'))
}

/**
 * Downloads the family encrypted. The file is first decrypted again and compared, as a wrong one
 * would be lost data. Resolves to false, with nothing downloaded, when anything fails.
 */
export async function saveEncryptedFile(data: FamilyData, password: PasswordKey, opened?: string): Promise<boolean> {
  try {
    const content = new TextEncoder().encode(serializeFamily(data))
    const file = await encrypt(content, password)
    const check = await decrypt(file, password)
    if (check.length !== content.length || !check.every((byte, index) => byte === content[index])) return false
    download(new Blob([file], { type: 'application/octet-stream' }), savedFileName(opened, '.rodokmen'))
    return true
  } catch {
    // Deliberately not logged: nothing about the data or the password may get into the console.
    return false
  }
}
