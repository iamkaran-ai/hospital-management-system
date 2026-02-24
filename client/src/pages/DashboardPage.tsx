import { Activity, CalendarClock, Stethoscope, Users } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { useLocalDb } from '../lib/useLocalDb'
import { getDoctor, getPatient, listAppointments, listDoctors, listPatients } from '../lib/db'

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string
  value: string
  icon: React.ReactNode
  tone: 'sky' | 'emerald' | 'indigo'
}) {
  const toneCls =
    tone === 'sky'
      ? 'from-sky-50 to-sky-100 text-sky-700'
      : tone === 'emerald'
        ? 'from-emerald-50 to-emerald-100 text-emerald-700'
        : 'from-indigo-50 to-indigo-100 text-indigo-700'

  return (
    <div className="hms-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-slate-600">{label}</div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">{value}</div>
        </div>
        <div className={`rounded-2xl bg-gradient-to-br ${toneCls} p-3`}>{icon}</div>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { db } = useLocalDb()
  const patients = listPatients(db)
  const doctors = listDoctors(db)
  const appointments = listAppointments(db)

  const upcoming = appointments
    .filter((a) => a.status === 'Scheduled')
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5)

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Quick snapshot of patients, doctors, and appointments."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total patients"
          value={String(patients.length)}
          icon={<Users className="size-5" />}
          tone="sky"
        />
        <StatCard
          label="Total doctors"
          value={String(doctors.length)}
          icon={<Stethoscope className="size-5" />}
          tone="emerald"
        />
        <StatCard
          label="Total appointments"
          value={String(appointments.length)}
          icon={<CalendarClock className="size-5" />}
          tone="indigo"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="hms-card lg:col-span-2">
          <div className="border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Activity className="size-4 text-slate-500" />
              Upcoming appointments
            </div>
          </div>
          <div className="p-5">
            {upcoming.length ? (
              <div className="space-y-3">
                {upcoming.map((a) => {
                  const p = getPatient(db, a.patientId)
                  const d = getDoctor(db, a.doctorId)
                  return (
                    <div
                      key={a.id}
                      className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-slate-900">
                          {p?.name ?? 'Unknown patient'} • {d?.name ?? 'Unknown doctor'}
                        </div>
                        <div className="mt-1 text-xs text-slate-600">
                          {new Date(a.date).toLocaleString()}
                        </div>
                      </div>
                      <div className="text-xs font-medium text-sky-700">
                        {a.status}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-sm text-slate-600">No upcoming appointments.</div>
            )}
          </div>
        </div>

        <div className="hms-card">
          <div className="border-b border-slate-200 px-5 py-4">
            <div className="text-sm font-semibold text-slate-900">Seeded data</div>
            <div className="mt-1 text-xs text-slate-600">
              Data is stored in localStorage and can be edited freely.
            </div>
          </div>
          <div className="p-5 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Patients</span>
              <span className="font-semibold text-slate-900">{patients.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Doctors</span>
              <span className="font-semibold text-slate-900">{doctors.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Appointments</span>
              <span className="font-semibold text-slate-900">{appointments.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

