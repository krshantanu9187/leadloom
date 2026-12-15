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

// Save a text file. Inside a claude.ai artifact the host handles downloads; elsewhere a normal link works.
let dlP
const getDownloads = () => (dlP ??= (window.claude?.use
  ? Promise.race([window.claude.use('downloads'), new Promise((r) => setTimeout(() => r(null), 1500))]).catch(() => null)
  : Promise.resolve(null)))
export async function saveFile(filename, text, type = 'text/plain') {
  const dl = await getDownloads()
  if (dl) { try { await dl.save({ filename, data: text }) } catch { /* declined */ } return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = filename; document.body.append(a); a.click(); a.remove()
}
