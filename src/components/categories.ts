import { mdiCircle, mdiRhombus, mdiTriangle } from '@mdi/js'
import type { Category } from '../domain/timeSlots'

export const categories = {
  green: { label: 'Green', icon: mdiCircle },
  yellow: { label: 'Yellow', icon: mdiTriangle },
  red: { label: 'Red', icon: mdiRhombus },
} satisfies Record<Category, { label: string; icon: string }>
