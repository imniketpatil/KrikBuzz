import { create } from 'zustand'
import { clearAuthSession, readAuthSession, writeAuthSession } from '../utils/authSession.js'

const restoredSession = readAuthSession()

export const useAuthStore = create((set) => ({
  user: restoredSession.user,
  token: restoredSession.token,
  isAuthenticated: Boolean(restoredSession.token && restoredSession.user),
  isLoading: Boolean(restoredSession.token),

  login: ({ token, user }) => {
    writeAuthSession(token, user)
    set({ token, user, isAuthenticated: true, isLoading: false })
  },

  logout: () => {
    clearAuthSession()
    set({ token: null, user: null, isAuthenticated: false, isLoading: false })
  },

  setUser: (user) => set((state) => {
    if (state.token && user) writeAuthSession(state.token, user)
    return { user, isAuthenticated: Boolean(state.token && user) }
  }),

  setLoading: (isLoading) => set({ isLoading }),
}))
