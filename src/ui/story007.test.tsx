// Story 007: opening encrypted files, the password dialogs and how long the password is remembered.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { encrypt, importPassword, OVERHEAD_BYTES, type PasswordKey } from '../io/crypto'
import { MAX_BYTES, readFamilyFile } from '../io/readFile'
import { sampleFamily } from '../model/sampleFamily'
import { fitsInFile, serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { errorMessage } from './errorMessage'
import { passwordProblem } from './password'
import { PasswordDialog } from './PasswordDialog'
import { addedShown, deletedShown, editedShown, initialShown, openedShown, savedShown } from './shown'
import { strings } from './strings'
import { addToTree, openFamily } from './treeState'

const encrypted = async (text: string, password: PasswordKey) =>
  new Blob([await encrypt(new TextEncoder().encode(text), password)])

const open = (file: Blob, password?: PasswordKey) => openFamily(file, undefined, password)

describe('opening an encrypted file', () => {
  it('asks for the password first and then gives the same family', async () => {
    const password = await importPassword('a')
    const file = await encrypted(serializeFamily(sampleFamily), password)

    expect(await open(file)).toEqual({ ok: false, error: { code: 'passwordNeeded' } })
    expect(await open(file, await importPassword('b'))).toEqual({ ok: false, error: { code: 'wrongPassword' } })
    const opened = await open(file, password)
    expect(opened.ok && serializeFamily(opened.data)).toBe(serializeFamily(sampleFamily))
  })

  it('rejects a damaged header without asking', async () => {
    const whole = new Uint8Array(await (await encrypted('{}', await importPassword('a'))).arrayBuffer())

    expect(await open(new Blob([whole.slice(0, 20)]))).toEqual({ ok: false, error: { code: 'truncated' } })
    const version = whole.slice()
    version[8] = 2
    expect(await open(new Blob([version]))).toEqual({ ok: false, error: { code: 'unknownEncryption' } })
    const iterations = whole.slice()
    iterations[10] = 255
    expect(await open(new Blob([iterations]))).toEqual({ ok: false, error: { code: 'badIterations' } })
  })

  it.each([
    ['{"version":1,"persons":[],"unions":[]}', 'noPersons'],
    ['{"version":2}', 'unsupportedVersion'],
    ['{"version":1', 'notJson'],
    ['{"version":1,"persons":[{"id":"a"}],"unions":[],"unions":[]}', 'duplicateField'],
    [' '.repeat(3), 'notJson'],
  ])('checks the decrypted %s like a plain file', async (text, code) => {
    const password = await importPassword('a')

    const opened = await open(await encrypted(text, password), password)

    expect(opened.ok ? 'ok' : opened.error.code).toBe(code)
    // The same message as for the plain file.
    expect(opened).toEqual(await open(new Blob([text])))
  })

  it('opens a family right at the size limit', async () => {
    const password = await importPassword('a')
    const withNotes = (notes: string): FamilyData => ({
      version: 1,
      persons: [{ id: 'a', notes }],
      unions: [],
    })
    // Without indentation, which is how the largest families are written.
    const notes = 'x'.repeat(MAX_BYTES - JSON.stringify(withNotes('')).length)
    const data = withNotes(notes)
    expect(fitsInFile(data)).toBe(true)
    const text = serializeFamily(data)
    expect(text.length).toBe(MAX_BYTES)

    const file = await encrypted(text, password)

    expect(file.size).toBe(MAX_BYTES + OVERHEAD_BYTES)
    expect(await readFamilyFile(file, password)).toMatchObject({ ok: true })
    expect(await readFamilyFile(new Blob([file, 'x']), password)).toEqual({ ok: false, error: { code: 'tooLarge' } })
  })

  it.each(['truncated', 'unknownEncryption', 'badIterations', 'passwordNeeded', 'wrongPassword'] as const)(
    'has a sentence for %s',
    (code) => {
      expect(errorMessage({ code })).toBe(`${strings.openFailed} ${strings.fileErrors[code]}`)
    },
  )
})

describe('the remembered password', () => {
  const password = {} as PasswordKey
  const tree = { cards: [], links: [], width: 0, height: 0 } as never

  it('is kept by saving and by changes of the tree', () => {
    const saved = savedShown(initialShown, password)

    expect(saved.passwordKey).toBe(password)
    // As after saving without encryption.
    expect(savedShown(editedShown(saved, sampleFamily)).passwordKey).toBe(password)
    expect(deletedShown(saved, sampleFamily, tree).passwordKey).toBe(password)
    expect(addedShown(saved, { data: sampleFamily, tree, id: 'a' }, false).passwordKey).toBe(password)
  })

  it('is forgotten with the tree', async () => {
    const saved = savedShown(initialShown, password)
    const added = await addToTree(undefined, { ...emptyInput, firstName: 'Anna' })
    if (!added.ok) throw new Error(added.error)

    expect(initialShown.passwordKey).toBeUndefined()
    expect(addedShown(saved, added, true).passwordKey).toBeUndefined()
    expect(openedShown(saved, sampleFamily, tree, 'a.json').passwordKey).toBeUndefined()
    const other = {} as PasswordKey
    expect(openedShown(saved, sampleFamily, tree, 'b.rodokmen', other).passwordKey).toBe(other)
  })
})

const emptyInput = {
  firstName: '',
  lastName: '',
  birthSurname: '',
  sex: '' as const,
  birthDate: '',
  birthPlace: '',
  deathDate: '',
  deathPlace: '',
  occupation: '',
  notes: '',
}

describe('passwordProblem', () => {
  it('refuses only an empty password and two different entries', () => {
    expect(passwordProblem('', '')).toBe('empty')
    expect(passwordProblem('', 'a')).toBe('empty')
    expect(passwordProblem('a', 'b')).toBe('mismatch')
    expect(passwordProblem('a ', 'a')).toBe('mismatch')
    expect(passwordProblem('a', 'a')).toBeUndefined()
    expect(passwordProblem(' ', ' ')).toBeUndefined()
    expect(passwordProblem('ž'.normalize('NFC'), 'ž'.normalize('NFD'))).toBeUndefined()
  })
})

describe('PasswordDialog', () => {
  const dialog = (kind: 'set' | 'change' | 'open', busy = false) =>
    renderToStaticMarkup(
      <PasswordDialog
        task={kind === 'open' ? { kind, file: new File([], '<b>a.rodokmen') } : { kind }}
        busy={busy}
        onSubmit={() => Promise.resolve(undefined)}
        onCancel={() => {}}
      />,
    )

  it.each(['set', 'change', 'open'] as const)('has nothing the browser could submit (%s)', (kind) => {
    const html = dialog(kind)

    expect(html).not.toContain('<form')
    expect(html).not.toContain('type="submit"')
    expect(html).not.toContain('name=')
    for (const [field] of html.matchAll(/<input[^>]*type="password"[^>]*>/g)) {
      expect(html).toContain(`for="${/ id="([^"]*)"/.exec(field)![1]}"`)
    }
    expect(html).toContain(strings.password.show)
    expect(html).not.toContain('šifrovaný,')
  })

  it('asks twice for a new password and says that it cannot be recovered', () => {
    for (const kind of ['set', 'change'] as const) {
      expect(dialog(kind).match(/type="password"/g)).toHaveLength(2)
      expect(dialog(kind)).toContain(strings.password.noRecovery)
    }
    expect(dialog('change')).toContain(strings.password.oldFiles)
    expect(dialog('set')).not.toContain(strings.password.oldFiles)
  })

  it('says that the file will be encrypted only when the password is set', () => {
    expect(dialog('set')).toContain(strings.password.encrypts)
    expect(dialog('change')).not.toContain(strings.password.encrypts)
    expect(dialog('open')).not.toContain(strings.password.encrypts)
  })

  it('asks once when opening and shows the file name only as text', () => {
    const html = dialog('open')

    expect(html.match(/type="password"/g)).toHaveLength(1)
    expect(html).toContain('&lt;b&gt;a.rodokmen')
  })

  it('says that it is working', () => {
    expect(dialog('set', true)).toContain(strings.password.encrypting)
    expect(dialog('open', true)).toContain(strings.password.decrypting)
    expect(dialog('set', true)).toContain('aria-disabled="true"')
  })
})
