export type PasswordTask = { kind: 'set' } | { kind: 'change' } | { kind: 'open'; file: File }

export type PasswordFailure = 'wrongPassword' | 'saveFailed'

/** The only rules: not empty, and both entries the same. There are no rules about strength. */
export function passwordProblem(password: string, repeated: string): 'empty' | 'mismatch' | undefined {
  if (password === '') return 'empty'
  // The same letters may be typed in two ways, the key is derived from the normalized text.
  return password.normalize('NFC') === repeated.normalize('NFC') ? undefined : 'mismatch'
}
