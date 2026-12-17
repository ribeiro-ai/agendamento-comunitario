import { useCallback, useEffect, useRef } from 'react'
import '../styles/portfolio-bar.css'

const ACK_KEY = 'gr_portfolio_welcome_ack'
const SCROLL_KEYS = new Set([' ', 'PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp'])

export function PortfolioBar() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const continueBtnRef = useRef<HTMLButtonElement>(null)
  const lockedRef = useRef(false)

  const blockScroll = useCallback((event: Event) => {
    event.preventDefault()
    event.stopImmediatePropagation()
  }, [])

  const blockScrollKeys = useCallback((event: KeyboardEvent) => {
    if (SCROLL_KEYS.has(event.key) && event.target !== continueBtnRef.current) {
      event.preventDefault()
    }
  }, [])

  const unlockPage = useCallback(() => {
    if (!lockedRef.current) return
    lockedRef.current = false
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
    window.removeEventListener('wheel', blockScroll, { capture: true })
    window.removeEventListener('touchmove', blockScroll, { capture: true })
    document.removeEventListener('keydown', blockScrollKeys, { capture: true })
  }, [blockScroll, blockScrollKeys])

  const lockPage = useCallback(() => {
    if (lockedRef.current) return
    lockedRef.current = true
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    window.addEventListener('wheel', blockScroll, { capture: true, passive: false })
    window.addEventListener('touchmove', blockScroll, { capture: true, passive: false })
    document.addEventListener('keydown', blockScrollKeys, { capture: true })
  }, [blockScroll, blockScrollKeys])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || typeof dialog.showModal !== 'function') return

    const onCancel = (event: Event) => {
      event.preventDefault()
    }

    dialog.addEventListener('cancel', onCancel)
    dialog.addEventListener('close', unlockPage)

    try {
      const alreadyAck = window.sessionStorage.getItem(ACK_KEY) === '1'
      if (!alreadyAck) {
        lockPage()
        dialog.showModal()
        dialog.focus()
      }
    } catch {
      // indisponível
    }

    return () => {
      dialog.removeEventListener('cancel', onCancel)
      dialog.removeEventListener('close', unlockPage)
      unlockPage()
    }
  }, [lockPage, unlockPage])

  const handleContinue = () => {
    unlockPage()
    dialogRef.current?.close()
    try {
      window.sessionStorage.setItem(ACK_KEY, '1')
    } catch {
      // sessionStorage indisponível
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="gr-dialog"
      tabIndex={-1}
      aria-label="Aviso de versão demonstrativa"
    >
      <div className="gr-dialog__body">
        <div className="gr-dialog__author">
          <img
            src="/gr-avatar.png"
            alt="Gabriel Ribeiro"
            width={84}
            height={84}
            className="gr-dialog__avatar"
          />

          <div className="gr-dialog__identity">
            <p className="gr-dialog__name">Gabriel Ribeiro</p>
            <p className="gr-dialog__role">UX/UI &amp; Product Designer</p>
          </div>
        </div>

        <hr className="gr-dialog__divider" />

        <p className="gr-dialog__desc">
          Esta é uma versão demonstrativa de portfólio. Os dados exibidos são fictícios e ficam apenas nesta sessão.
        </p>

        <button
          ref={continueBtnRef}
          type="button"
          className="gr-dialog__cta"
          onClick={handleContinue}
        >
          Continuar
        </button>
      </div>
    </dialog>
  )
}
