import type { HTMLAttributes, ReactElement } from 'react'
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'neutral' | 'success' | 'warning' | 'destructive' | 'outline'
}
export function Badge(props: BadgeProps): ReactElement
