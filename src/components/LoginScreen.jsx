import { useState } from 'react'
import Button from './Button.jsx'
import { IconEye, IconEyeOff } from './Icons.jsx'
import {
  resetPasswordForEmail,
  signInWithEmail,
  signUpWithEmail,
} from '../lib/auth.js'
import { isSupabaseConfigured } from '../lib/supabase.js'

function formatAuthError(err) {
  const msg = String(err?.message || '').trim()
  const lower = msg.toLowerCase()
  if (lower.includes('rate limit') || err?.status === 429 || lower.includes('too many requests')) {
    return 'Email limit reached on the free auth tier (about 2 emails/hour). Sign in with an existing account, try again later, or use Live Demo below.'
  }
  if (lower.includes('email not confirmed') || lower.includes('not confirmed')) {
    return 'Your email is not confirmed yet. Check your inbox for the verification link, or explore the Live Demo below.'
  }
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password (or unverified signup email). Check your credentials or try the Live Demo below.'
  }
  return msg || 'Authentication failed. Please try again.'
}

export default function LoginScreen({ onEnterDemo }) {
  const [mode, setMode] = useState('login') // 'login' | 'signup' | 'forgot'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')

    const cleanEmail = email.trim()
    if (!cleanEmail) {
      setError('Please enter your email.')
      return
    }

    if (mode !== 'forgot' && !password) {
      setError('Please enter your password.')
      return
    }

    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        await signInWithEmail(cleanEmail, password)
      } else if (mode === 'signup') {
        const res = await signUpWithEmail(cleanEmail, password, fullName)
        if (res?.user && !res?.session) {
          setInfo('Check your email for a verification link to complete your signup.')
          setMode('login')
        }
      } else if (mode === 'forgot') {
        await resetPasswordForEmail(cleanEmail)
        setInfo('Password reset link sent. Check your email inbox.')
        setMode('login')
      }
    } catch (err) {
      setError(formatAuthError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-canvas px-4 py-8 text-ink">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/5 blur-[120px]" />

      <div className="relative z-10 w-full max-w-[400px] rounded-2xl border border-line bg-surface p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-accent/30 bg-accent/15 text-accent">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="8" className="fill-accent/20" />
              <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" stroke="currentColor" className="text-accent/50" />
              <path
                d="M9 22V10h7.2c2.4 0 4 1.35 4 3.45 0 2.05-1.55 3.4-4 3.4H12.2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="text-ink"
              />
              <path d="M9 22h10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-accent" />
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-widest text-ink">FINORA</h1>
          <p className="mt-0.5 text-xs text-muted">Personal finance, made clear.</p>
        </div>

        <div className="mt-6">
          <div className="mb-5 text-center">
            <h2 className="text-base font-semibold text-ink">
              {mode === 'login' && 'Welcome back'}
              {mode === 'signup' && 'Create your account'}
              {mode === 'forgot' && 'Reset password'}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {mode === 'login' && 'Sign in to continue to FINORA.'}
              {mode === 'signup' && 'Start tracking your finances in INR.'}
              {mode === 'forgot' && 'We will send a reset link to your email.'}
            </p>
          </div>

          {!isSupabaseConfigured ? (
            <div className="mb-4 rounded-xl border border-warning/30 bg-warning/10 p-3 text-center text-xs text-warning">
              Supabase environment variables are missing in <code>.env.local</code>. Add{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error ? (
              <div className="rounded-xl border border-expense/30 bg-expense/10 p-3 text-center text-xs font-medium text-expense">
                {error}
              </div>
            ) : null}

            {info ? (
              <div className="rounded-xl border border-accent/30 bg-accent/10 p-3 text-center text-xs font-medium text-accent">
                {info}
              </div>
            ) : null}

            {mode === 'signup' ? (
              <div>
                <label htmlFor="login-name" className="mb-1 block text-xs font-medium text-muted">
                  Full Name
                </label>
                <input
                  id="login-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-line/80 bg-surface-2 px-3.5 py-2.5 text-xs text-ink placeholder-faint transition-all focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/50"
                />
              </div>
            ) : null}

            <div>
              <label htmlFor="login-email" className="mb-1 block text-xs font-medium text-muted">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-line/80 bg-surface-2 px-3.5 py-2.5 text-xs text-ink placeholder-faint transition-all focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/50"
              />
            </div>

            {mode !== 'forgot' ? (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-xs font-medium text-muted">
                    Password
                  </label>
                  {mode === 'login' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot')
                        setError('')
                        setInfo('')
                      }}
                      className="text-[11px] font-medium text-accent hover:underline"
                    >
                      Forgot password?
                    </button>
                  ) : null}
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-line/80 bg-surface-2 py-2.5 pl-3.5 pr-10 text-xs text-ink placeholder-faint transition-all focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted transition-colors hover:bg-surface hover:text-ink focus:outline-none"
                  >
                    {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                  </button>
                </div>
              </div>
            ) : null}

            <Button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="mt-1 w-full rounded-xl py-2.5 text-xs font-semibold"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign in'
                  : mode === 'signup'
                    ? 'Create account'
                    : 'Send reset link'}
            </Button>
          </form>

          {onEnterDemo ? (
            <div className="mt-4">
              <button
                type="button"
                onClick={onEnterDemo}
                className="w-full rounded-xl border border-line bg-surface-2/70 px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-surface-2"
              >
                Try Live Demo (No Sign-Up) →
              </button>
            </div>
          ) : null}

          <div className="mt-5 border-t border-line/60 pt-4 text-center text-xs text-muted">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setError('')
                    setInfo('')
                  }}
                  className="font-semibold text-accent hover:underline"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setError('')
                    setInfo('')
                  }}
                  className="font-semibold text-accent hover:underline"
                >
                  Back to sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
