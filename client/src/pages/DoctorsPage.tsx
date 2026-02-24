import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { Modal } from '../components/Modal'
import { FormField } from '../components/FormField'
import { addDoctor, deleteDoctor, listDoctors, updateDoctor } from '../lib/db'
import { useLocalDb } from '../lib/useLocalDb'
import type { Doctor } from '../lib/types'
import { DAYS, isPhone, required } from '../lib/validation'

type DoctorDraft = {
  name: string
  specialty: string
  availableDays: string[]
  phoneNumber: string
}

function toDraft(d?: Doctor | null): DoctorDraft {
  return {
    name: d?.name ?? '',
    specialty: d?.specialty ?? '',
    availableDays: d?.availableDays ?? [],
    phoneNumber: d?.phoneNumber ?? '',
  }
}

export function DoctorsPage() {
  const { db, commit } = useLocalDb()
  const doctors = listDoctors(db)

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = editingId ? doctors.find((d) => d.id === editingId) : null
  const [draft, setDraft] = useState<DoctorDraft>(() => toDraft(null))
  const [touched, setTouched] = useState(false)

  const errors = useMemo(() => {
    return {
      name: required(draft.name),
      specialty: required(draft.specialty),
      phoneNumber: required(draft.phoneNumber) ?? isPhone(draft.phoneNumber),
      availableDays: draft.availableDays.length ? undefined : 'Select at least one day',
    }
  }, [draft])

  const hasErrors = Object.values(errors).some(Boolean)

  const onAdd = () => {
    setEditingId(null)
    setDraft(toDraft(null))
    setTouched(false)
    setOpen(true)
  }

  const onEdit = (d: Doctor) => {
    setEditingId(d.id)
    setDraft(toDraft(d))
    setTouched(false)
    setOpen(true)
  }

  const onToggleDay = (day: string) => {
    setDraft((cur) => {
      const set = new Set(cur.availableDays)
      if (set.has(day)) set.delete(day)
      else set.add(day)
      return { ...cur, availableDays: Array.from(set) }
    })
  }

  const onSave = () => {
    setTouched(true)
    if (hasErrors) return

    if (editingId) {
      commit(
        updateDoctor(db, editingId, {
          name: draft.name.trim(),
          specialty: draft.specialty.trim(),
          availableDays: draft.availableDays.slice().sort(),
          phoneNumber: draft.phoneNumber.trim(),
        }),
      )
    } else {
      commit(
        addDoctor(db, {
          name: draft.name.trim(),
          specialty: draft.specialty.trim(),
          availableDays: draft.availableDays.slice().sort(),
          phoneNumber: draft.phoneNumber.trim(),
        }),
      )
    }

    setOpen(false)
  }

  const onDelete = (d: Doctor) => {
    const ok = confirm(`Delete doctor "${d.name}"? This also removes their appointments.`)
    if (!ok) return
    commit(deleteDoctor(db, d.id))
  }

  return (
    <div>
      <PageHeader
        title="Doctors"
        subtitle="Manage doctors and their availability."
        right={
          <button className="hms-btn-primary" onClick={onAdd} type="button">
            <Plus className="size-4" />
            Add doctor
          </button>
        }
      />

      <div className="hms-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Specialty</th>
                <th className="px-5 py-3">Available days</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doctors.map((d) => (
                <tr key={d.id} className="bg-white">
                  <td className="px-5 py-3 font-medium text-slate-900">{d.name}</td>
                  <td className="px-5 py-3 text-slate-700">{d.specialty}</td>
                  <td className="px-5 py-3 text-slate-700">{d.availableDays.join(', ') || '—'}</td>
                  <td className="px-5 py-3 text-slate-700">{d.phoneNumber}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button className="hms-btn-ghost" onClick={() => onEdit(d)} type="button">
                        <Pencil className="size-4" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                      <button className="hms-btn-danger" onClick={() => onDelete(d)} type="button">
                        <Trash2 className="size-4" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!doctors.length ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-600">
                    No doctors yet. Add your first doctor.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        title={editing ? `Edit doctor: ${editing.name}` : 'Add doctor'}
        onClose={() => setOpen(false)}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Name" error={touched ? errors.name : undefined}>
            <input
              className="hms-input"
              value={draft.name}
              onChange={(e) => setDraft((c) => ({ ...c, name: e.target.value }))}
              placeholder="e.g. Dr. Jane Smith"
            />
          </FormField>

          <FormField label="Specialty" error={touched ? errors.specialty : undefined}>
            <input
              className="hms-input"
              value={draft.specialty}
              onChange={(e) => setDraft((c) => ({ ...c, specialty: e.target.value }))}
              placeholder="e.g. Cardiology"
            />
          </FormField>

          <FormField label="Phone number" error={touched ? errors.phoneNumber : undefined}>
            <input
              className="hms-input"
              value={draft.phoneNumber}
              onChange={(e) => setDraft((c) => ({ ...c, phoneNumber: e.target.value }))}
              placeholder="e.g. 9991112233"
            />
          </FormField>

          <FormField label="Available days" error={touched ? errors.availableDays : undefined}>
            <div className="grid grid-cols-4 gap-2 rounded-2xl border border-slate-200 bg-white p-3">
              {DAYS.map((day) => {
                const active = draft.availableDays.includes(day)
                return (
                  <button
                    key={day}
                    type="button"
                    className={[
                      'rounded-xl px-2 py-2 text-xs font-medium transition',
                      active
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100',
                    ].join(' ')}
                    onClick={() => onToggleDay(day)}
                  >
                    {day}
                  </button>
                )
              })}
            </div>
          </FormField>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button className="hms-btn-ghost" onClick={() => setOpen(false)} type="button">
            Cancel
          </button>
          <button className="hms-btn-primary" onClick={onSave} type="button">
            {editing ? 'Save changes' : 'Create doctor'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

