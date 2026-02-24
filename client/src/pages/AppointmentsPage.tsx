import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { Modal } from '../components/Modal'
import { FormField } from '../components/FormField'
import {
  addAppointment,
  deleteAppointment,
  getDoctor,
  getPatient,
  listAppointments,
  listDoctors,
  listPatients,
  updateAppointment,
} from '../lib/db'
import { useLocalDb } from '../lib/useLocalDb'
import type { Appointment, AppointmentStatus } from '../lib/types'
import { APPOINTMENT_STATUSES, required } from '../lib/validation'

type AppointmentDraft = {
  patientId: string
  doctorId: string
  date: string // input[type=datetime-local]
  status: AppointmentStatus
}

function toDraft(a?: Appointment | null): AppointmentDraft {
  return {
    patientId: a?.patientId ?? '',
    doctorId: a?.doctorId ?? '',
    date: a?.date ? a.date.slice(0, 16) : '',
    status: a?.status ?? 'Scheduled',
  }
}

export function AppointmentsPage() {
  const { db, commit } = useLocalDb()
  const appointments = listAppointments(db)
  const patients = listPatients(db)
  const doctors = listDoctors(db)

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = editingId ? appointments.find((a) => a.id === editingId) : null
  const [draft, setDraft] = useState<AppointmentDraft>(() => toDraft(null))
  const [touched, setTouched] = useState(false)

  const errors = useMemo(() => {
    return {
      patientId: required(draft.patientId),
      doctorId: required(draft.doctorId),
      date: required(draft.date),
    }
  }, [draft])

  const hasErrors = Object.values(errors).some(Boolean)

  const onAdd = () => {
    setEditingId(null)
    setDraft(toDraft(null))
    setTouched(false)
    setOpen(true)
  }

  const onEdit = (a: Appointment) => {
    setEditingId(a.id)
    setDraft(toDraft(a))
    setTouched(false)
    setOpen(true)
  }

  const onSave = () => {
    setTouched(true)
    if (hasErrors) return

    const iso = new Date(draft.date).toISOString()

    if (editingId) {
      commit(
        updateAppointment(db, editingId, {
          patientId: draft.patientId,
          doctorId: draft.doctorId,
          date: iso,
          status: draft.status,
        }),
      )
    } else {
      commit(
        addAppointment(db, {
          patientId: draft.patientId,
          doctorId: draft.doctorId,
          date: iso,
          status: draft.status,
        }),
      )
    }

    setOpen(false)
  }

  const onDelete = (a: Appointment) => {
    const p = getPatient(db, a.patientId)
    const ok = confirm(`Delete appointment for "${p?.name ?? 'Unknown patient'}"?`)
    if (!ok) return
    commit(deleteAppointment(db, a.id))
  }

  return (
    <div>
      <PageHeader
        title="Appointments"
        subtitle="Create and manage appointments."
        right={
          <button className="hms-btn-primary" onClick={onAdd} type="button">
            <Plus className="size-4" />
            Create appointment
          </button>
        }
      />

      <div className="hms-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Patient</th>
                <th className="px-5 py-3">Doctor</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((a) => {
                const p = getPatient(db, a.patientId)
                const d = getDoctor(db, a.doctorId)
                return (
                  <tr key={a.id} className="bg-white">
                    <td className="px-5 py-3 text-slate-700">{new Date(a.date).toLocaleString()}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">{p?.name ?? 'Unknown patient'}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-slate-900">{d?.name ?? 'Unknown doctor'}</div>
                      <div className="text-xs text-slate-500">{d?.specialty ?? ''}</div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={
                          a.status === 'Completed'
                            ? 'rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700'
                            : 'rounded-full bg-sky-50 px-2 py-1 text-xs font-medium text-sky-700'
                        }
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button className="hms-btn-ghost" onClick={() => onEdit(a)} type="button">
                          <Pencil className="size-4" />
                          <span className="hidden sm:inline">Edit</span>
                        </button>
                        <button className="hms-btn-danger" onClick={() => onDelete(a)} type="button">
                          <Trash2 className="size-4" />
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {!appointments.length ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-600">
                    No appointments yet. Create your first appointment.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        title={editing ? 'Edit appointment' : 'Create appointment'}
        onClose={() => setOpen(false)}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Patient" error={touched ? errors.patientId : undefined}>
            <select
              className="hms-input"
              value={draft.patientId}
              onChange={(e) => setDraft((c) => ({ ...c, patientId: e.target.value }))}
            >
              <option value="">Select patient</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Doctor" error={touched ? errors.doctorId : undefined}>
            <select
              className="hms-input"
              value={draft.doctorId}
              onChange={(e) => setDraft((c) => ({ ...c, doctorId: e.target.value }))}
            >
              <option value="">Select doctor</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.specialty})
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Date & time" error={touched ? errors.date : undefined}>
            <input
              className="hms-input"
              type="datetime-local"
              value={draft.date}
              onChange={(e) => setDraft((c) => ({ ...c, date: e.target.value }))}
            />
          </FormField>

          <FormField label="Status">
            <select
              className="hms-input"
              value={draft.status}
              onChange={(e) =>
                setDraft((c) => ({ ...c, status: e.target.value as AppointmentStatus }))
              }
            >
              {APPOINTMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button className="hms-btn-ghost" onClick={() => setOpen(false)} type="button">
            Cancel
          </button>
          <button className="hms-btn-primary" onClick={onSave} type="button">
            {editing ? 'Save changes' : 'Create appointment'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

