import type { ReactElement, ReactNode } from 'react'
export function Modal(props: {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
  trigger?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}): ReactElement
