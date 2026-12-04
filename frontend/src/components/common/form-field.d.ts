import type { ReactElement, ReactNode } from 'react'
export function FormField(props: {
  id: string
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactElement
  adornment?: ReactNode
}): ReactElement
