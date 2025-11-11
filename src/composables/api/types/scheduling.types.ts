// Scheduling Data Types
export interface AllocationData {
  cityName: string
  date: string
  slots: number
  [key: string]: any
}

export interface OpenDayResponse {
  success: boolean
  message?: string
  slots?: number
}

export interface BlockData {
  cityName: string
  date: string
  reason?: string
  [key: string]: any
}

export interface BlockDayResponse {
  success: boolean
  message?: string
}

export interface UnblockDayResponse {
  success: boolean
  message?: string
}

export interface ZeroData {
  cityName: string
  date: string
  [key: string]: any
}

export interface ZeroOutDayResponse {
  success: boolean
  message?: string
}

export interface MonthlyAdminViewResponse {
  days: DaySchedule[]
  cityName: string
  yearMonth: string
}

export interface DaySchedule {
  date: string
  available: number
  booked: number
  blocked: boolean
  reason?: string
}

export interface DeleteSlotsResponse {
  success: boolean
  deleted: number
  message?: string
}

export interface DeleteSlotAtTimeResponse {
  success: boolean
  message?: string
}

export interface AppointmentForDay {
  id: string
  time: string
  applicantName: string
  status: string
  [key: string]: any
}

export interface AppointmentsForDayResponse {
  appointments: AppointmentForDay[]
  date: string
  cityName: string
}

// Scheduling API methods signature types
export interface SchedulingApiMethods {
  doOpenDay: (allocationData: AllocationData) => Promise<OpenDayResponse>
  doBlockDay: (blockData: BlockData) => Promise<BlockDayResponse>
  doUnblockDay: (cityName: string, date: string) => Promise<UnblockDayResponse>
  doZeroOutDay: (zeroData: ZeroData) => Promise<ZeroOutDayResponse>
  doMonthlyAdminView: (cityName: string, yearMonth: string) => Promise<MonthlyAdminViewResponse>
  doDeleteSlots: (cityName: string, date: string) => Promise<DeleteSlotsResponse>
  doDeleteSlotAtTime: (cityName: string, date: string, time: string) => Promise<DeleteSlotAtTimeResponse>
  doAppointmentsForDay: (cityName: string, date: string) => Promise<AppointmentsForDayResponse>
}