import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authApi } from '@/services/auth-api.js'
import { useAuth } from '@/contexts/auth-context.js'
import { PageContainer } from '@/components/common/page.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'

const schema = z.object({
  email: z.email('Enter a valid email address.').max(254),
  password: z.string(),
  confirmPassword: z.string(),
})
export default function PasswordResetPage({ reset = false }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { setUser } = useAuth()
  const [link] = useState(() => new URLSearchParams(location.hash.slice(1)))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    if (reset && location.hash) navigate('/reset-password', { replace: true })
  }, [reset, location.hash, navigate])
  const validation = schema.superRefine((value, ctx) => {
    if (!reset) return
    if (value.password.length < 12 || value.password.length > 128)
      ctx.addIssue({ code: 'custom', path: ['password'], message: 'Use 12–128 characters.' })
    if (value.password !== value.confirmPassword)
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords must match.' })
  })
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(validation),
    defaultValues: { email: link.get('email') || '', password: '', confirmPassword: '' },
  })
  const submit = handleSubmit(async (values) => {
    setError('')
    try {
      const response = reset
        ? await authApi.reset({ ...values, token: link.get('token') || '' })
        : await authApi.forgot(values.email)
      if (reset) setUser(null)
      setMessage(response.message || 'Request completed.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to complete the request.')
    }
  })
  const missingToken = reset && !link.get('token')
  return (
    <PageContainer className="py-12">
      <Card className="mx-auto max-w-md p-6 sm:p-8">
        <h1 className="text-3xl font-semibold">
          {reset ? 'Reset your password' : 'Forgot your password?'}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {reset
            ? 'Choose a new, unique password for your account.'
            : 'Enter your account email to request a reset link.'}
        </p>
        {message ? (
          <p role="status" className="mt-6 rounded-lg bg-secondary p-4 text-sm">
            {message}
          </p>
        ) : missingToken ? (
          <p role="alert" className="mt-6 text-sm">
            This reset link is incomplete.{' '}
            <Link className="text-primary underline" to="/forgot-password">
              Request a new link
            </Link>
            .
          </p>
        ) : (
          <form onSubmit={submit} noValidate className="mt-6 space-y-5">
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <FormField
              id="reset-email"
              label="Email address"
              required
              error={errors.email?.message}
            >
              <Input type="email" autoComplete="email" {...register('email')} />
            </FormField>
            {reset && (
              <>
                <FormField
                  id="reset-password"
                  label="New password"
                  required
                  error={errors.password?.message}
                >
                  <Input type="password" autoComplete="new-password" {...register('password')} />
                </FormField>
                <FormField
                  id="reset-confirm"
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
              </>
            )}
            <Button className="w-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait…' : reset ? 'Reset password' : 'Send reset instructions'}
            </Button>
          </form>
        )}
        <Link to="/login" className="mt-6 inline-block text-sm text-primary">
          Back to sign in
        </Link>
      </Card>
    </PageContainer>
  )
}
