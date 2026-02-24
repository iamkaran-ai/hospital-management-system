export type Gender = 'Male' | 'Female' | 'Other'

export type AppointmentStatus = 'Scheduled' | 'Completed'

export type Patient = {
  id: string
  name: string
  age: number
  gender: Gender
  contact: string
  address: string
  medicalHistory: string
  createdAt: string
  updatedAt: string
}

export type Doctor = {
  id: string
  name: string
  specialty: string
  availableDays: string[]
  phoneNumber: string
  createdAt: string
  updatedAt: string
}

export type Appointment = {
  id: string
  patientId: string
  doctorId: string
  date: string // ISO string
  status: AppointmentStatus
  createdAt: string
  updatedAt: string
}

export type Db = {
  patients: Patient[]
  doctors: Doctor[]
  appointments: Appointment[]
  seededAt?: string
}

