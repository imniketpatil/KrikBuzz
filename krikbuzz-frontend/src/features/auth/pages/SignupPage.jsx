import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { signup as signupRequest } from '../../../services/authService.js'
import { useAuthStore } from '../../../store/useAuthStore.js'
import AuthField from '../components/AuthField.jsx'
import AuthShell from '../components/AuthShell.jsx'
import PasswordField from '../components/PasswordField.jsx'
import { getAuthErrorMessage, isValidEmail } from '../utils/authErrors.js'

function SignupPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isLoading = useAuthStore((state) => state.isLoading)
  const saveLogin = useAuthStore((state) => state.login)
  const navigate = useNavigate()

  if (isAuthenticated && !isLoading) return <Navigate to="/matches" replace />

  function validate() {
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Name is required.'
    else if (name.trim().length > 100) nextErrors.name = 'Name cannot exceed 100 characters.'
    if (!email.trim()) nextErrors.email = 'Email is required.'
    else if (!isValidEmail(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Password is required.'
    else if (password.length < 8 || password.length > 72) nextErrors.password = 'Password must contain between 8 and 72 characters.'
    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    if (!validate()) return

    setIsSubmitting(true)
    try {
      const response = await signupRequest({ name: name.trim(), email: email.trim(), password })
      // The backend signup contract returns the same token + user session as login.
      if (!response?.data?.token || !response.data.user) throw new Error('The signup response did not include a session.')
      saveLogin(response.data)
      navigate('/matches', { replace: true })
    } catch (error) {
      setFormError(getAuthErrorMessage(error, 'We could not create your account. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell eyebrow="Join the crowd" title="Create account" description="One account gets you closer to every match." footer={<>Already have an account? <Link to="/login" className="font-semibold text-lime-300 hover:text-lime-200">Sign in</Link></>}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <div role="alert" className="rounded-xl border border-rose-300/20 bg-rose-400/[0.08] px-4 py-3 text-sm leading-5 text-rose-200">{formError}</div>}
        <AuthField id="name" label="Full name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" maxLength={100} error={fieldErrors.name} />
        <AuthField id="email" label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" maxLength={150} error={fieldErrors.email} />
        <PasswordField id="password" label="Password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="8–72 characters" autoComplete="new-password" maxLength={72} error={fieldErrors.password} />
        <p className="pt-0.5 text-xs leading-5 text-emerald-50/35">Use between 8 and 72 characters for your password.</p>
        <button type="submit" disabled={isSubmitting} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? <><LoaderCircle size={17} className="animate-spin" /> Creating account…</> : <>Create account <ArrowRight size={17} /></>}
        </button>
      </form>
    </AuthShell>
  )
}

export default SignupPage
