import type { Shift, ShiftDaySchedule } from '@/api/types'
import { toTimeInput } from '@/utils/dates'

/** 0 = Sunday … 6 = Saturday */
export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const

export type Weekday = (typeof WEEKDAYS)[number]

export function isWeekday(value: number): value is Weekday {
  return WEEKDAYS.includes(value as Weekday)
}

export function timeIsAfter(start: string, end: string): boolean {
  const a = start.length === 5 ? `${start}:00` : start
  const b = end.length === 5 ? `${end}:00` : end
  return b > a
}

export function shiftDays(item: Shift): number[] {
  if (item.days?.length) return [...item.days].filter(isWeekday).sort((a, b) => a - b)
  if (item.daySchedules?.length) {
    return [...new Set(item.daySchedules.map((row) => row.dayOfWeek))].filter(isWeekday).sort((a, b) => a - b)
  }
  return [...WEEKDAYS]
}

export function shiftHasDaySchedule(item: Shift): boolean {
  return Boolean(item.days?.length || item.daySchedules?.length)
}

export function shiftSchedules(item: Shift): ShiftDaySchedule[] {
  if (item.daySchedules?.length) {
    return [...item.daySchedules].sort((a, b) => a.dayOfWeek - b.dayOfWeek)
  }
  const days = shiftDays(item)
  const startTime = item.defaultStartTime || item.startTime
  const endTime = item.defaultEndTime || item.endTime
  return days.map((dayOfWeek) => ({ dayOfWeek, startTime, endTime }))
}

export function shiftUsesSameTime(item: Shift): boolean {
  if (item.applySameTimeToAllDays === false) return false
  const rows = shiftSchedules(item)
  if (rows.length < 2) return true
  const first = `${toTimeInput(rows[0].startTime)}-${toTimeInput(rows[0].endTime)}`
  return rows.every((row) => `${toTimeInput(row.startTime)}-${toTimeInput(row.endTime)}` === first)
}

export function shiftTimeRange(item: Shift): string {
  const start = item.defaultStartTime || item.startTime
  const end = item.defaultEndTime || item.endTime
  return `${toTimeInput(start)} - ${toTimeInput(end)}`
}
