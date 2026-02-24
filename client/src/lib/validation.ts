import type { AppointmentStatus, Gender } from './types'

export function required(value: string) {
  return value.trim().length ? undefined : 'Required'
}

export function isPositiveInt(value: string) {
  const n = Number(value)
  if (!Number.isInteger(n) || n <= 0) return 'Must be a positive number'
  return undefined
}

export function isPhone(value: string) {
  const cleaned = value.replace(/[^\d+]/g, '')
  if (cleaned.length < 8) return 'Enter a valid phone number'
  return undefined
}

export const GENDERS: Gender[] = ['Male', 'Female', 'Other']

export const APPOINTMENT_STATUSES: AppointmentStatus[] = ['Scheduled', 'Completed']

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

