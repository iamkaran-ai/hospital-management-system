import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { Modal } from '../components/Modal'
import { FormField } from '../components/FormField'
import { addPatient, deletePatient, listPatients, updatePatient } from '../lib/db'
import { useLocalDb } from '../lib/useLocalDb'
import type { Gender, Patient } from '../lib/types'
import { GENDERS, isPhone, isPositiveInt, required } from '../lib/validation'

type PatientDraft = {
  name: string
  age: string
  gender: Gender
  contact: string
  address: string
  medicalHistory: string
}

function toDraft(p?: Patient | null): PatientDraft {
  return {
    name: p?.name ?? '',
    age: p?.age != null ? String(p.age) : '',
    gender: p?.gender ?? 'Male',
    contact: p?.contact ?? '',
    address: p?.address ?? '',
    medicalHistory: p?.medicalHistory ?? '',
  }
}

export function PatientsPage() {
  const { db, commit } = useLocalDb()
  const patients = listPatients(db)

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = editingId ? patients.find((p) => p.id === editingId) : null
  const [draft, setDraft] = useState<PatientDraft>(() => toDraft(null))
  const [touched, setTouched] = useState(false)

  const errors = useMemo(() => {
    return {
      name: required(draft.name),
      age: required(draft.age) ?? isPositiveInt(draft.age),
      contact: required(draft.contact) ?? isPhone(draft.contact),
      address: required(draft.address),
    }
  }, [draft])

  const hasErrors = Object.values(errors).some(Boolean)

  const onAdd = () => {
    setEditingId(null)
    setDraft(toDraft(null))
    setTouched(false)
    setOpen(true)
  }

  const onEdit = (p: Patient) => {
    setEditingId(p.id)
    setDraft(toDraft(p))
    setTouched(false)
    setOpen(true)
  }

  const onSave = () => {
    setTouched(true)
    if (hasErrors) return

    if (editingId) {
      commit(
        updatePatient(db, editingId, {
          name: draft.name.trim(),
          age: Number(draft.age),
          gender: draft.gender,
          contact: draft.contact.trim(),
          address: draft.address.trim(),
          medicalHistory: draft.medicalHistory.trim(),
        }),
      )
    } else {
      commit(
        addPatient(db, {
          name: draft.name.trim(),
          age: Number(draft.age),
          gender: draft.gender,
          contact: draft.contact.trim(),
          address: draft.address.trim(),
          medicalHistory: draft.medicalHistory.trim(),
        }),
      )
    }

    setOpen(false)
  }

  const onDelete = (p: Patient) => {
    const ok = confirm(`Delete patient "${p.name}"? This also removes their appointments.`)
    if (!ok) return
    commit(deletePatient(db, p.id))
  }

  return (
    <div>
      <PageHeader
        title="Patients"
        subtitle="Add, edit, delete, and view patient details."
        right={
          <button className="hms-btn-primary" onClick={onAdd} type="button">
            <Plus className="size-4" />
            Add patient
          </button>
        }
      />

      <div className="hms-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Age</th>
                <th className="px-5 py-3">Gender</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.map((p) => (
                <tr key={p.id} className="bg-white">
                  <td className="px-5 py-3">
                    <div className="font-medium text-slate-900">{p.name}</div>
                    <div className="text-xs text-slate-500 line-clamp-1">{p.address}</div>
                  </td>
                  <td className="px-5 py-3 text-slate-700">{p.age}</td>
                  <td className="px-5 py-3 text-slate-700">{p.gender}</td>
                  <td className="px-5 py-3 text-slate-700">{p.contact}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <Link className="hms-btn-ghost" to={`/patients/${p.id}`}>
                        <Eye className="size-4" />
                        <span className="hidden sm:inline">View</span>
                      </Link>
                      <button className="hms-btn-ghost" onClick={() => onEdit(p)} type="button">
                        <Pencil className="size-4" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                      <button className="hms-btn-danger" onClick={() => onDelete(p)} type="button">
                        <Trash2 className="size-4" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!patients.length ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-600">
                    No patients yet. Add your first patient.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        title={editing ? `Edit patient: ${editing.name}` : 'Add patient'}
        onClose={() => setOpen(false)}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Name" error={touched ? errors.name : undefined}>
            <input
              className="hms-input"
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              placeholder="e.g. John Doe"
            />
          </FormField>

          <FormField label="Age" error={touched ? errors.age : undefined}>
            <input
              className="hms-input"
              inputMode="numeric"
              value={draft.age}
              onChange={(e) => setDraft((d) => ({ ...d, age: e.target.value }))}
              placeholder="e.g. 32"
            />
          </FormField>

          <FormField label="Gender">
            <select
              className="hms-input"
              value={draft.gender}
              onChange={(e) => setDraft((d) => ({ ...d, gender: e.target.value as Gender }))}
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Contact" error={touched ? errors.contact : undefined}>
            <input
              className="hms-input"
              value={draft.contact}
              onChange={(e) => setDraft((d) => ({ ...d, contact: e.target.value }))}
              placeholder="e.g. 9876543210"
            />
          </FormField>

          <div className="sm:col-span-2">
            <FormField label="Address" error={touched ? errors.address : undefined}>
              <input
                className="hms-input"
                value={draft.address}
                onChange={(e) => setDraft((d) => ({ ...d, address: e.target.value }))}
                placeholder="Full address"
              />
            </FormField>
          </div>

          <div className="sm:col-span-2">
            <FormField label="Medical history">
              <textarea
                className="hms-input min-h-28"
                value={draft.medicalHistory}
                onChange={(e) => setDraft((d) => ({ ...d, medicalHistory: e.target.value }))}
                placeholder="Notes, allergies, past conditions..."
              />
            </FormField>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button className="hms-btn-ghost" onClick={() => setOpen(false)} type="button">
            Cancel
          </button>
          <button className="hms-btn-primary" onClick={onSave} type="button">
            {editing ? 'Save changes' : 'Create patient'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

