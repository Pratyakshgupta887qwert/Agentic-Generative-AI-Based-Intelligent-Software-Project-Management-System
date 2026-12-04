import type { HTMLAttributes, ReactElement, ReactNode } from 'react'
export function PageContainer(props: HTMLAttributes<HTMLDivElement>): ReactElement
export function PageHeader(props: {
  title: string
  eyebrow?: string
  description?: string
  actions?: ReactNode
  children?: ReactNode
}): ReactElement
export function Section(
  props: HTMLAttributes<HTMLElement> & {
    title?: string
    description?: string
    actions?: ReactNode
  },
): ReactElement
