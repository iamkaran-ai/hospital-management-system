import { ArrowLeft, ClipboardList, Phone, User } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { useLocalDb } from '../lib/useLocalDb'
import { getPatient, listAppointments, getDoctor } from '../lib/db'

export function PatientDetailsPage() {
  const { patientId } = useParams()
  const { db } = useLocalDb()

  const patient = patientId ? getPatient(db, patientId) : null
  const appts = patientId
    ? listAppointments(db).filter((a) => a.patientId === patientId)
    : []

  if (!patient) {
    return (
      <div>
        <PageHeader title="Patient not found" subtitle="The patient may have been deleted." />
        <Link className="hms-btn-ghost" to="/patients">
          <ArrowLeft className="size-4" />
          Back to patients
        </Link>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={patient.name}
        subtitle="Patient details"
        right={
          <Link className="hms-btn-ghost" to="/patients">
            <ArrowLeft className="size-4" />
            Back
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="hms-card p-5 lg:col-span-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <User className="size-4 text-slate-500" />
            Profile
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <div className="text-xs text-slate-500">Age</div>
              <div className="mt-1 text-sm font-medium text-slate-900">{patient.age}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Gender</div>
              <div className="mt-1 text-sm font-medium text-slate-900">{patient.gender}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Phone className="size-3" />
                Contact
              </div>
              <div className="mt-1 text-sm font-medium text-slate-900">{patient.contact}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-xs text-slate-500">Address</div>
              <div className="mt-1 text-sm font-medium text-slate-900">{patient.address}</div>
            </div>
          </div>
        </div>

        <div className="hms-card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ClipboardList className="size-4 text-slate-500" />
            Medical history
          </div>
          <div className="mt-3 whitespace-pre-wrap text-sm text-slate-700">
            {patient.medicalHistory.trim().length ? patient.medicalHistory : '—'}
          </div>
        </div>
      </div>

      <div className="mt-6 hms-card overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="text-sm font-semibold text-slate-900">Appointments</div>
          <div className="mt-1 text-xs text-slate-600">Appointments for this patient.</div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Doctor</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appts.map((a) => {
                const d = getDoctor(db, a.doctorId)
                return (
                  <tr key={a.id} className="bg-white">
                    <td className="px-5 py-3 text-slate-700">{new Date(a.date).toLocaleString()}</td>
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
                  </tr>
                )
              })}
              {!appts.length ? (
                <tr>
                  <td colSpan={3} className="px-5 py-10 text-center text-slate-600">
                    No appointments for this patient.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

