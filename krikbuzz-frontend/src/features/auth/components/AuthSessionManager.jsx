import { useEffect } from 'react'
import { getCurrentUser } from '../../../services/authService.js'
import { queryClient } from '../../../services/queryClient.js'
import { useAuthStore } from '../../../store/useAuthStore.js'

function AuthSessionManager() {
  const token = useAuthStore((state) => state.token)
  const user = useAuthStore((state) => state.user)
  const isLoading = useAuthStore((state) => state.isLoading)
  const logout = useAuthStore((state) => state.logout)
  const setLoading = useAuthStore((state) => state.setLoading)
  const setUser = useAuthStore((state) => state.setUser)

  useEffect(() => {
    const handleUnauthorized = () => {
      queryClient.clear()
      logout()
    }
    window.addEventListener('krikbuzz:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('krikbuzz:unauthorized', handleUnauthorized)
  }, [logout])

  useEffect(() => {
    if (!token || !isLoading) return undefined

    let active = true
    getCurrentUser()
      .then((currentUser) => {
        const currentEmail = typeof currentUser === 'string' ? currentUser : currentUser?.email
        if (!active) return
        if (currentEmail?.toLowerCase() === user?.email?.toLowerCase()) {
          setUser(user)
        } else {
          logout()
        }
      })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 401 || error.response?.status === 403) logout()
        else setLoading(false)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [isLoading, logout, setLoading, setUser, token, user])

  return null
}

export default AuthSessionManager
