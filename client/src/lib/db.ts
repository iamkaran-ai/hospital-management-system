import type { Appointment, Db, Doctor, Patient } from './types'
import { makeSeedDb } from '../data/seed'
import { STORAGE_KEY } from './dbStorageKey'

export function loadDb(): Db {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return makeSeedDb()
  try {
    return JSON.parse(raw) as Db
  } catch {
    return makeSeedDb()
  }
}

export function saveDb(db: Db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

export function ensureSeeded(): Db {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seeded = makeSeedDb()
    saveDb(seeded)
    return seeded
  }
  return loadDb()
}

function touch<T extends { updatedAt: string }>(item: T): T {
  return { ...item, updatedAt: new Date().toISOString() }
}

export function listPatients(db: Db) {
  return [...db.patients].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function listDoctors(db: Db) {
  return [...db.doctors].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function listAppointments(db: Db) {
  return [...db.appointments].sort((a, b) => b.date.localeCompare(a.date))
}

export function addPatient(db: Db, input: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Db {
  const now = new Date().toISOString()
  const next: Patient = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now }
  return { ...db, patients: [next, ...db.patients] }
}

export function updatePatient(db: Db, id: string, patch: Partial<Omit<Patient, 'id' | 'createdAt'>>): Db {
  return {
    ...db,
    patients: db.patients.map((p) => (p.id === id ? touch({ ...p, ...patch }) : p)),
  }
}

export function deletePatient(db: Db, id: string): Db {
  return {
    ...db,
    patients: db.patients.filter((p) => p.id !== id),
    appointments: db.appointments.filter((a) => a.patientId !== id),
  }
}

export function addDoctor(db: Db, input: Omit<Doctor, 'id' | 'createdAt' | 'updatedAt'>): Db {
  const now = new Date().toISOString()
  const next: Doctor = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now }
  return { ...db, doctors: [next, ...db.doctors] }
}

export function updateDoctor(db: Db, id: string, patch: Partial<Omit<Doctor, 'id' | 'createdAt'>>): Db {
  return {
    ...db,
    doctors: db.doctors.map((d) => (d.id === id ? touch({ ...d, ...patch }) : d)),
  }
}

export function deleteDoctor(db: Db, id: string): Db {
  return {
    ...db,
    doctors: db.doctors.filter((d) => d.id !== id),
    appointments: db.appointments.filter((a) => a.doctorId !== id),
  }
}

export function addAppointment(
  db: Db,
  input: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>,
): Db {
  const now = new Date().toISOString()
  const next: Appointment = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now }
  return { ...db, appointments: [next, ...db.appointments] }
}

export function updateAppointment(
  db: Db,
  id: string,
  patch: Partial<Omit<Appointment, 'id' | 'createdAt'>>,
): Db {
  return {
    ...db,
    appointments: db.appointments.map((a) => (a.id === id ? touch({ ...a, ...patch }) : a)),
  }
}

export function deleteAppointment(db: Db, id: string): Db {
  return { ...db, appointments: db.appointments.filter((a) => a.id !== id) }
}

export function getPatient(db: Db, id: string) {
  return db.patients.find((p) => p.id === id) ?? null
}

export function getDoctor(db: Db, id: string) {
  return db.doctors.find((d) => d.id === id) ?? null
}

export function getAppointment(db: Db, id: string) {
  return db.appointments.find((a) => a.id === id) ?? null
}

