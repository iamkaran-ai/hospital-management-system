import type { Appointment, Db, Doctor, Patient } from '../lib/types'

const now = () => new Date().toISOString()

const makePatient = (p: Omit<Patient, 'createdAt' | 'updatedAt'>): Patient => ({
  ...p,
  createdAt: now(),
  updatedAt: now(),
})

const makeDoctor = (d: Omit<Doctor, 'createdAt' | 'updatedAt'>): Doctor => ({
  ...d,
  createdAt: now(),
  updatedAt: now(),
})

const makeAppt = (a: Omit<Appointment, 'createdAt' | 'updatedAt'>): Appointment => ({
  ...a,
  createdAt: now(),
  updatedAt: now(),
})

export function makeSeedDb(): Db {
  const patients: Patient[] = [
    makePatient({
      id: crypto.randomUUID(),
      name: 'Aarav Sharma',
      age: 28,
      gender: 'Male',
      contact: '9876543210',
      address: 'Sector 21, Noida',
      medicalHistory: 'Seasonal allergies. No known chronic conditions.',
    }),
    makePatient({
      id: crypto.randomUUID(),
      name: 'Meera Iyer',
      age: 34,
      gender: 'Female',
      contact: '9123456780',
      address: 'Indiranagar, Bengaluru',
      medicalHistory: 'Migraine history. Vitamin D deficiency.',
    }),
    makePatient({
      id: crypto.randomUUID(),
      name: 'Rahul Verma',
      age: 45,
      gender: 'Male',
      contact: '9988776655',
      address: 'Andheri West, Mumbai',
      medicalHistory: 'Hypertension controlled with medication.',
    }),
    makePatient({
      id: crypto.randomUUID(),
      name: 'Sana Khan',
      age: 23,
      gender: 'Female',
      contact: '9012345678',
      address: 'Banjara Hills, Hyderabad',
      medicalHistory: 'Asthma (mild). Uses inhaler as needed.',
    }),
    makePatient({
      id: crypto.randomUUID(),
      name: 'Vikram Singh',
      age: 52,
      gender: 'Male',
      contact: '9090909090',
      address: 'Raja Park, Jaipur',
      medicalHistory: 'Type 2 diabetes. Regular follow-ups advised.',
    }),
  ]

  const doctors: Doctor[] = [
    makeDoctor({
      id: crypto.randomUUID(),
      name: 'Dr. Ananya Rao',
      specialty: 'Cardiology',
      availableDays: ['Mon', 'Wed', 'Fri'],
      phoneNumber: '9991112233',
    }),
    makeDoctor({
      id: crypto.randomUUID(),
      name: 'Dr. Kabir Mehta',
      specialty: 'General Medicine',
      availableDays: ['Tue', 'Thu', 'Sat'],
      phoneNumber: '8882223344',
    }),
    makeDoctor({
      id: crypto.randomUUID(),
      name: 'Dr. Neha Gupta',
      specialty: 'Pulmonology',
      availableDays: ['Mon', 'Thu'],
      phoneNumber: '7773334455',
    }),
    makeDoctor({
      id: crypto.randomUUID(),
      name: 'Dr. Rohan Das',
      specialty: 'Neurology',
      availableDays: ['Wed', 'Sat'],
      phoneNumber: '6664445566',
    }),
  ]

  const [p1, p2, p3, p4] = patients
  const [d1, d2, d3, d4] = doctors

  const upcoming = (daysFromNow: number) =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)

  const appointments: Appointment[] = [
    makeAppt({
      id: crypto.randomUUID(),
      patientId: p1.id,
      doctorId: d2.id,
      date: upcoming(1),
      status: 'Scheduled',
    }),
    makeAppt({
      id: crypto.randomUUID(),
      patientId: p2.id,
      doctorId: d4.id,
      date: upcoming(2),
      status: 'Scheduled',
    }),
    makeAppt({
      id: crypto.randomUUID(),
      patientId: p3.id,
      doctorId: d1.id,
      date: upcoming(-2),
      status: 'Completed',
    }),
    makeAppt({
      id: crypto.randomUUID(),
      patientId: p4.id,
      doctorId: d3.id,
      date: upcoming(5),
      status: 'Scheduled',
    }),
  ]

  return {
    patients,
    doctors,
    appointments,
    seededAt: now(),
  }
}

