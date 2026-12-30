// The menu "Soubor" and the button for saving, the start of the toolbar.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { Icon, type IconName } from './Icon'
import { takeFile } from './input'
import { focusLeft, menuKey } from './menuState'
import { heldKey } from './prompts'
import { strings } from './strings'

interface Props {
  /** While a tree is being prepared, nothing that would replace, change or save it can be started. */
  busy: boolean
  onNew: (opener: HTMLElement) => void
  /** `opener` is the button the focus returns to from a password dialog. */
  onOpen: (file: File, opener?: HTMLElement) => void
  onSave: (opener: HTMLElement) => void
  onSavePlain: () => void
  /** Only while a password is remembered. */
  onChangePassword?: (opener: HTMLElement) => void
  /** Escape on the button while the menu is closed. */
  onEscape?: () => void
}

interface ItemProps {
  icon: IconName
  label: string
  disabled: boolean
  className?: string
  onClick: () => void
}

// Reached only by the arrow keys, not by Tab.
function MenuItem({ icon, label, disabled, className, onClick }: ItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      className={className}
      aria-disabled={disabled}
      onClick={onClick}
    >
      <Icon name={icon} />
      {label}
    </button>
  )
}

export function FileBar({ busy, onNew, onOpen, onSave, onSavePlain, onChangePassword, onEscape }: Props) {
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const triggerId = useId()
  const menuId = useId()

  const unlessBusy = (start: () => void) => {
    if (!busy) start()
  }
  const items = () => [...container.current!.querySelectorAll<HTMLElement>('[role="menuitem"]')]
  const close = () => {
    setOpen(false)
    trigger.current?.focus()
  }
  const focusItem = (index: number) => {
    // The item has to be visible to take the focus.
    flushSync(() => setOpen(true))
    items()[index].focus()
  }

  // The focus is on the button of the menu before the action starts: dialogs return it there, and it
  // is never left on a hidden item.
  const choose = (action: (opener: HTMLElement) => void) =>
    unlessBusy(() => {
      close()
      action(trigger.current!)
    })

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (container.current!.contains(event.target as Node)) return
      // Not left on an item which is about to be hidden; the click may then move it elsewhere.
      if (container.current!.contains(document.activeElement)) trigger.current!.focus()
      setOpen(false)
    }
    // While capturing, so that nothing under the pointer can keep the event to itself.
    document.addEventListener('pointerdown', outside, true)
    return () => document.removeEventListener('pointerdown', outside, true)
  }, [open])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // A held Enter must not open the menu and go on to choose from it.
    if (heldKey(event.key, event.repeat)) return event.preventDefault()
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const all = items()
    const action = menuKey(event.key, open, all.indexOf(document.activeElement as HTMLElement), all.length)
    if (!action) {
      if (event.key === 'Escape') onEscape?.()
      return
    }
    if (action.type !== 'leave') event.preventDefault()
    if (action.type === 'focus') focusItem(action.index)
    else close()
  }

  const toggle = (event: MouseEvent) => {
    // No clicks means Enter or the space bar.
    if (!open && event.detail === 0) return focusItem(0)
    setOpen(!open)
    // Not every browser focuses a clicked button, and the keys have to reach the menu.
    trigger.current?.focus()
  }

  return (
    <>
      <div
        ref={container}
        className="file-menu"
        onKeyDown={onKeyDown}
        // A dialog, shown while a file is being opened, takes the focus and the menu would stay under it.
        onBlur={(event) => {
          if (focusLeft(event.currentTarget, event.relatedTarget)) setOpen(false)
        }}
      >
        <button
          ref={trigger}
          id={triggerId}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={toggle}
        >
          <Icon name="openFile" />
          {strings.fileMenu}
          <span aria-hidden="true">{open ? '▴' : '▾'}</span>
        </button>
        <div
          id={menuId}
          className="menu"
          role="menu"
          aria-labelledby={triggerId}
          hidden={!open}
          // A click on the frame or the separator must not take the focus away.
          onMouseDown={(event) => event.preventDefault()}
        >
          <MenuItem icon="newTree" label={strings.newTree} disabled={busy} onClick={() => choose(onNew)} />
          <MenuItem
            icon="openFile"
            label={strings.openFile}
            disabled={busy}
            onClick={() => choose(() => field.current!.click())}
          />
          <MenuItem icon="saveFile" label={strings.saveFile} disabled={busy} onClick={() => choose(onSave)} />
          {onChangePassword && (
            <MenuItem
              icon="changePassword"
              label={strings.changePassword}
              disabled={busy}
              onClick={() => choose(onChangePassword)}
            />
          )}
          <hr />
          <MenuItem
            icon="savePlain"
            label={strings.savePlain}
            disabled={busy}
            className="quiet"
            onClick={() => choose(() => onSavePlain())}
          />
        </div>
      </div>
      {/* Outside the menu, so that it stays in the page while the menu is closed. */}
      <input
        ref={field}
        id="open-file"
        name="file"
        className="file-field"
        type="file"
        accept=".rodokmen,.json,application/json"
        onChange={(event) => {
          const file = takeFile(event.currentTarget)
          if (file) onOpen(file, trigger.current ?? undefined)
        }}
      />
      {/* aria-disabled: a really disabled button would lose the focus. */}
      <button
        type="button"
        className="primary"
        aria-disabled={busy}
        onClick={(event) => unlessBusy(() => onSave(event.currentTarget))}
      >
        <Icon name="saveFile" />
        {strings.saveFile}
      </button>
    </>
  )
}
