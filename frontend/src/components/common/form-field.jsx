import { cloneElement } from 'react'
import { Label } from '@/components/ui/input.jsx'

export function FormField({ id, label, hint, error, required, children, adornment }) {
  const describedBy =
    [hint && `${id}-hint`, error && `${id}-error`, children.props['aria-describedby']]
      .filter(Boolean)
      .join(' ') || undefined
  return (
    <div className="space-y-2.5">
      <Label htmlFor={id}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-1 text-destructive">
            *
          </span>
        )}
      </Label>
      <div className="relative">
        {cloneElement(children, {
          id,
          'aria-invalid': Boolean(error) || undefined,
          'aria-describedby': describedBy,
          'aria-required': required || undefined,
        })}
        {adornment}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs leading-5 text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
