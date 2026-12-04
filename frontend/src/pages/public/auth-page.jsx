import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/contexts/auth-context.js'
import { PageContainer } from '@/components/common/page.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'

const schema = z.object({
  fullName: z.string(),
  email: z.email('Enter a valid email address.').max(254),
  password: z.string().min(1, 'Enter your password.').max(128),
  confirmPassword: z.string(),
  acceptTerms: z.boolean(),
  rememberMe: z.boolean(),
})
export default function AuthPage({ mode }) {
  const registering = mode === 'register'
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [search] = useSearchParams()
  const plan = ['free', 'pro', 'team'].find((value) => value === search.get('plan'))
  const validation = schema.superRefine((value, ctx) => {
    if (!registering) return
    if (value.fullName.trim().length < 2 || value.fullName.length > 100)
      ctx.addIssue({
        code: 'custom',
        path: ['fullName'],
        message: 'Enter a name between 2 and 100 characters.',
      })
    if (value.password.length < 12)
      ctx.addIssue({ code: 'custom', path: ['password'], message: 'Use at least 12 characters.' })
    if (value.confirmPassword !== value.password)
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords must match.' })
    if (!value.acceptTerms)
      ctx.addIssue({
        code: 'custom',
        path: ['acceptTerms'],
        message: 'Accept the terms to continue.',
      })
  })
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(validation),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
      rememberMe: false,
    },
  })
  const submit = handleSubmit(async (values) => {
    setError('')
    try {
      if (registering) await auth.register(values)
      else await auth.login(values)
      const from = location.state?.from
      navigate(typeof from === 'string' && from.startsWith('/app') ? from : '/app/dashboard', {
        replace: true,
      })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to sign in.')
    }
  })
  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-md">
        <div className="mb-7 text-center">
          <span className="mb-4 inline-flex size-11 items-center justify-center rounded-xl border bg-card">
            <LockKeyhole className="size-5 text-primary" />
          </span>
          <h1 className="text-3xl font-semibold tracking-tight">
            {registering ? 'Make room for great work.' : 'Welcome back.'}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {registering ? 'Create your account and start planning.' : 'Sign in to your workspace.'}
          </p>
          {registering && plan && (
            <Badge variant="outline" className="mt-4 capitalize">
              {plan} plan · Illustrative pricing
            </Badge>
          )}
        </div>
        <Card className="p-6 sm:p-8">
          <form className="space-y-5" onSubmit={submit} noValidate>
            {error && (
              <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </p>
            )}
            {registering && (
              <FormField id="auth-name" label="Full name" required error={errors.fullName?.message}>
                <Input autoComplete="name" {...register('fullName')} />
              </FormField>
            )}
            <FormField id="auth-email" label="Email address" required error={errors.email?.message}>
              <Input type="email" autoComplete="email" {...register('email')} />
            </FormField>
            <FormField
              id="auth-password"
              label="Password"
              required
              hint={
                registering
                  ? 'Use 12–128 characters. A long, unique passphrase works well.'
                  : undefined
              }
              error={errors.password?.message}
              adornment={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1 size-8"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </Button>
              }
            >
              <Input
                type={visible ? 'text' : 'password'}
                autoComplete={registering ? 'new-password' : 'current-password'}
                className="pr-11"
                {...register('password')}
              />
            </FormField>
            {registering ? (
              <>
                <FormField
                  id="auth-confirm"
                  label="Confirm password"
                  required
                  error={errors.confirmPassword?.message}
                >
                  <Input
                    type="password"
                    autoComplete="new-password"
                    {...register('confirmPassword')}
                  />
                </FormField>
                <label className="flex items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1 accent-primary"
                    {...register('acceptTerms')}
                  />{' '}
                  <span>
                    I accept the{' '}
                    <Link to="/terms" className="text-primary underline">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy" className="text-primary underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
                {errors.acceptTerms && (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.acceptTerms.message}
                  </p>
                )}
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-primary" {...register('rememberMe')} />{' '}
                  Remember me for 30 days
                </label>
                <Link to="/forgot-password" className="text-primary">
                  Forgot password?
                </Link>
              </div>
            )}
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {registering ? 'Already have an account?' : 'New around here?'}{' '}
            <Link
              className="font-medium text-primary"
              to={registering ? '/login' : '/register'}
              state={location.state}
            >
              {registering ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </Card>
      </div>
    </PageContainer>
  )
}
