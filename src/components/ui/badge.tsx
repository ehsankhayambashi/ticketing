import { cn } from '@/lib/utils'
import type { Status, Priority } from '@/types'

interface BadgeProps {
  variant: 'status' | 'priority'
  value: Status | Priority
  className?: string
}

const statusStyles: Record<Status, string> = {
  open: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-warning/20 text-warning-foreground',
  closed: 'bg-muted text-muted-foreground',
}

const priorityStyles: Record<Priority, string> = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-warning/20 text-warning-foreground',
  high: 'bg-destructive/15 text-destructive',
}

const statusLabels: Record<Status, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  closed: 'Closed',
}

const priorityLabels: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export function Badge({ variant, value, className }: BadgeProps) {
  const styles = variant === 'status' ? statusStyles : priorityStyles
  const labels = variant === 'status' ? statusLabels : priorityLabels

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium',
        styles[value as keyof typeof styles],
        className
      )}
    >
      {labels[value as keyof typeof labels]}
    </span>
  )
}
