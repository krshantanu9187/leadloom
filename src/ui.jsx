import { createContext, useContext } from 'react'

// Lets any page open the shared deal editor / company file, or switch page.
export const UICtx = createContext({ openDeal: () => {}, openCompany: () => {}, go: () => {} })
export const useUI = () => useContext(UICtx)

// Copy helper that never throws (clipboard can be refused inside sandboxed viewers).
export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true } catch { /* fall through */ }
  try {
    const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'
    document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok
  } catch { return false }
}
