export const AUTH_SESSION_KEY = 'krikbuzz.auth.session'

export function readAuthSession() {
  if (typeof window === 'undefined') return { token: null, user: null }

  try {
    const session = JSON.parse(window.sessionStorage.getItem(AUTH_SESSION_KEY) || 'null')
    if (typeof session?.token !== 'string' || !session.token) {
      return { token: null, user: null }
    }

    return {
      token: session.token,
      user: session.user && typeof session.user === 'object' ? session.user : null,
    }
  } catch {
    try { window.sessionStorage.removeItem(AUTH_SESSION_KEY) } catch { /* Storage may be unavailable in restricted browser contexts. */ }
    return { token: null, user: null }
  }
}

export function writeAuthSession(token, user) {
  if (typeof window === 'undefined') return
  try { window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({ token, user })) } catch { /* The in-memory store remains usable for this tab. */ }
}

export function clearAuthSession() {
  if (typeof window === 'undefined') return
  try { window.sessionStorage.removeItem(AUTH_SESSION_KEY) } catch { /* Storage may be unavailable in restricted browser contexts. */ }
}
