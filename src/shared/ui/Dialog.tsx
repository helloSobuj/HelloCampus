import { useEffect, useId, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { useCopy } from '../i18n/i18n'
import { IconButton } from './Primitives'

function keepFocusInDialog(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab') return
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, summary, [tabindex]')]
    .filter((item) => item.tabIndex >= 0 && !item.matches(':disabled') && item.getClientRects().length > 0 && getComputedStyle(item).visibility === 'visible')
  const first = items[0]
  const last = items.at(-1)
  const active = document.activeElement
  if (!first || !last) return
  if (event.shiftKey && active === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

export function Dialog({ title, variant = 'dialog', onClose, children }: { title: string; variant?: 'dialog' | 'sheet'; onClose: () => void; children: ReactNode }) {
  const element = useRef<HTMLDialogElement>(null)
  const id = useId()
  const { t } = useCopy()

  useEffect(() => {
    const dialog = element.current
    const opener = document.activeElement
    dialog?.showModal()
    return () => {
      dialog?.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])

  return <dialog ref={element} className={'hc-dialog hc-dialog-' + variant} aria-labelledby={id}
    onKeyDown={(event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else keepFocusInDialog(event)
    }}
    onCancel={(event) => { event.preventDefault(); onClose() }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="hc-dialog-panel">
      <header><h2 id={id}>{title}</h2><IconButton icon="close" label={t('Close', 'বন্ধ করুন')} onClick={onClose} /></header>
      <div className="hc-dialog-body">{children}</div>
    </div>
  </dialog>
}
