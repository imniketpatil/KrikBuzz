import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getAuthErrorMessage, isValidEmail } from '../utils/authErrors.js'
import AuthField from '../components/AuthField.jsx'
import AuthShell from '../components/AuthShell.jsx'
import PasswordField from '../components/PasswordField.jsx'
import { login as loginRequest } from '../../../services/authService.js'
import { useAuthStore } from '../../../store/useAuthStore.js'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isLoading = useAuthStore((state) => state.isLoading)
  const saveLogin = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const location = useLocation()

  if (isAuthenticated && !isLoading) return <Navigate to="/matches" replace />

  function validate() {
    const nextErrors = {}
    if (!email.trim()) nextErrors.email = 'Email is required.'
    else if (!isValidEmail(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Password is required.'
    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    if (!validate()) return

    setIsSubmitting(true)
    try {
      const response = await loginRequest({ email: email.trim(), password })
      if (!response?.data?.token || !response.data.user) throw new Error('The login response did not include a session.')
      saveLogin(response.data)
      navigate(location.state?.from?.pathname || '/matches', { replace: true })
    } catch (error) {
      setFormError(getAuthErrorMessage(error, 'We could not sign you in. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell eyebrow="Welcome back" title="Sign in" description="Pick up where the match left off." footer={<>New to Krikbuzz? <Link to="/signup" className="font-semibold text-lime-300 hover:text-lime-200">Create an account</Link></>}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && <div role="alert" className="rounded-xl border border-rose-300/20 bg-rose-400/[0.08] px-4 py-3 text-sm leading-5 text-rose-200">{formError}</div>}
        <AuthField id="email" label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" error={fieldErrors.email} />
        <PasswordField id="password" label="Password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" error={fieldErrors.password} />
        <button type="submit" disabled={isSubmitting} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? <><LoaderCircle size={17} className="animate-spin" /> Signing in…</> : <>Sign in <ArrowRight size={17} /></>}
        </button>
      </form>
    </AuthShell>
  )
}

export default LoginPage
