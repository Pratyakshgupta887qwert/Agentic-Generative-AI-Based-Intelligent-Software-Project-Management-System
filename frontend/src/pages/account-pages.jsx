import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authApi } from '@/services/auth-api.js'
import { useAuth } from '@/contexts/auth-context.js'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  profileImageUrl: z
    .string()
    .max(2048)
    .refine((value) => {
      if (!value) return true
      try {
        const url = new URL(value)
        return url.protocol === 'https:' && !url.username && !url.password
      } catch {
        return false
      }
    }, 'Enter an HTTPS image URL or leave it blank.'),
})
export function ProfilePage() {
  const { user, setUser } = useAuth()
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user?.fullName || '', profileImageUrl: user?.profileImageUrl || '' },
  })
  if (!user) return null
  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Profile"
        description="Manage your personal details and account information."
      />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-6 sm:p-8">
          <div className="mb-7 flex items-center gap-4">
            <Avatar
              name={user.fullName}
              src={user.profileImageUrl || undefined}
              className="size-14"
            />
            <div>
              <h2 className="font-semibold">{user.fullName}</h2>
              <p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <form
            className="space-y-5"
            noValidate
            onSubmit={handleSubmit(async (values) => {
              setError('')
              setMessage('')
              try {
                const response = await authApi.profile({
                  ...values,
                  profileImageUrl: values.profileImageUrl || null,
                })
                setUser(response.data)
                setMessage('Profile updated.')
              } catch (reason) {
                setError(reason instanceof Error ? reason.message : 'Unable to update profile.')
              }
            })}
          >
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {message && (
              <p role="status" className="text-sm text-primary">
                {message}
              </p>
            )}
            <FormField
              id="profile-name"
              label="Full name"
              required
              error={errors.fullName?.message}
            >
              <Input autoComplete="name" {...register('fullName')} />
            </FormField>
            <FormField
              id="profile-image"
              label="Profile image URL"
              hint="Use an HTTPS image link. Leave blank to use your initials."
              error={errors.profileImageUrl?.message}
            >
              <Input type="url" {...register('profileImageUrl')} />
            </FormField>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save profile'}
            </Button>
          </form>
        </Card>
        <Card className="p-6 sm:p-8">
          <h2 className="text-lg font-semibold">Account information</h2>
          <dl className="mt-6 space-y-5 text-sm">
            {[
              ['Email', user.email],
              ['Roles', user.roles.join(', ')],
              ['Status', user.isActive ? 'Active' : 'Inactive'],
              ['Email verification', user.isEmailVerified ? 'Verified' : 'Not verified'],
              ['Joined', new Date(user.createdAt).toLocaleDateString()],
              ['Last updated', new Date(user.updatedAt).toLocaleDateString()],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="mt-1 break-all font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <Button asChild variant="outline" className="mt-7">
            <Link to="/app/settings/security">Password and security</Link>
          </Button>
        </Card>
      </div>
    </PageContainer>
  )
}
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z.string().min(12, 'Use at least 12 characters.').max(128),
    confirmPassword: z.string(),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords must match.',
  })
export function SecurityPage() {
  const { setUser, logout } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [leaving, setLeaving] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(passwordSchema) })
  return (
    <PageContainer className="max-w-3xl">
      <PageHeader
        title="Password and security"
        description="Keep your account secure with a unique password."
      />
      <Card className="p-6 sm:p-8">
        <h2 className="text-lg font-semibold">Change password</h2>
        <p className="mb-6 mt-2 text-sm text-muted-foreground">
          Changing your password signs you out on all devices.
        </p>
        <form
          className="space-y-5"
          noValidate
          onSubmit={handleSubmit(async (values) => {
            setError('')
            try {
              await authApi.changePassword(values)
              setUser(null)
              navigate('/login', { replace: true })
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : 'Unable to change password.')
            }
          })}
        >
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <FormField
            id="current-password"
            label="Current password"
            required
            error={errors.currentPassword?.message}
          >
            <Input
              type="password"
              autoComplete="current-password"
              {...register('currentPassword')}
            />
          </FormField>
          <FormField
            id="new-password"
            label="New password"
            required
            error={errors.newPassword?.message}
          >
            <Input type="password" autoComplete="new-password" {...register('newPassword')} />
          </FormField>
          <FormField
            id="confirm-new-password"
            label="Confirm password"
            required
            error={errors.confirmPassword?.message}
          >
            <Input type="password" autoComplete="new-password" {...register('confirmPassword')} />
          </FormField>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Updating…' : 'Change password'}
          </Button>
        </form>
      </Card>
      <Card className="mt-6 p-6 sm:p-8">
        <h2 className="text-lg font-semibold">Current session</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign out of this browser and invalidate its session immediately.
        </p>
        <Button
          variant="outline"
          disabled={leaving}
          className="mt-5"
          onClick={async () => {
            setLeaving(true)
            try {
              await logout()
              navigate('/login', { replace: true })
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : 'Unable to sign out.')
            } finally {
              setLeaving(false)
            }
          }}
        >
          Sign out
        </Button>
      </Card>
    </PageContainer>
  )
}
