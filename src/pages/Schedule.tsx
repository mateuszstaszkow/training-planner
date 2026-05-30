import { useMemo, useState } from 'react'
import { addDays, format, startOfWeek } from 'date-fns'
import { pl } from 'date-fns/locale'
import { useCollection } from '../hooks/useCollection'
import { EmptyState, Sheet } from '../components/ui'
import { CalendarIcon, PlusIcon } from '../components/Icons'
import { formatDatePl, todayISO } from '../lib/format'
import type { ScheduledTraining, ScheduleStatus } from '../types'

const statusMeta: Record<ScheduleStatus, { label: string; cls: string }> = {
  planned: { label: 'Zaplanowany', cls: 'bg-brand-100 text-brand-700' },
  done: { label: 'Wykonany', cls: 'bg-emerald-100 text-emerald-700' },
  skipped: { label: 'Pominięty', cls: 'bg-slate-200 text-slate-600' },
}

export default function Schedule() {
  const { items, add, update, remove } = useCollection<ScheduledTraining>(
    'schedule',
    'date',
    'asc',
  )
  const [selected, setSelected] = useState(todayISO())
  const [open, setOpen] = useState(false)

  const [title, setTitle] = useState('')
  const [focus, setFocus] = useState('')
  const [plannedExercises, setPlannedExercises] = useState('')

  const weekDays = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 })
    return Array.from({ length: 7 }, (_, i) => addDays(start, i))
  }, [])

  const dayItems = items.filter((s) => s.date === selected)

  async function save() {
    await add({
      date: selected,
      title: title.trim() || 'Trening',
      focus: focus.trim() || undefined,
      plannedExercises: plannedExercises.trim() || undefined,
      status: 'planned',
      createdAt: Date.now(),
    })
    setTitle('')
    setFocus('')
    setPlannedExercises('')
    setOpen(false)
  }

  function cycleStatus(s: ScheduledTraining) {
    const next: ScheduleStatus =
      s.status === 'planned' ? 'done' : s.status === 'done' ? 'skipped' : 'planned'
    update(s.id, { status: next })
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((d) => {
          const iso = format(d, 'yyyy-MM-dd')
          const isSelected = iso === selected
          const isToday = iso === todayISO()
          const count = items.filter((s) => s.date === iso).length
          return (
            <button
              key={iso}
              onClick={() => setSelected(iso)}
              className={`flex flex-col items-center rounded-xl py-2 transition ${
                isSelected
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200'
              }`}
            >
              <span className="text-[10px] uppercase">
                {format(d, 'EEEEEE', { locale: pl })}
              </span>
              <span className="text-base font-bold">{format(d, 'd')}</span>
              <span
                className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                  count
                    ? isSelected
                      ? 'bg-white'
                      : 'bg-brand-500'
                    : 'bg-transparent'
                } ${isToday && !isSelected ? 'ring-1 ring-brand-400' : ''}`}
              />
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600">
          {formatDatePl(selected)}
        </p>
        <button
          onClick={() => setOpen(true)}
          className="btn-primary px-3 py-1.5 text-xs"
        >
          <PlusIcon className="h-4 w-4" /> Dodaj
        </button>
      </div>

      {dayItems.length === 0 ? (
        <EmptyState
          icon={<CalendarIcon className="h-10 w-10" />}
          title="Brak treningów tego dnia"
          subtitle="Zaplanuj trening i trzymaj się harmonogramu."
        />
      ) : (
        <div className="space-y-3">
          {dayItems.map((s) => (
            <div key={s.id} className="card space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold">{s.title}</p>
                  {s.focus && (
                    <p className="text-xs text-slate-500">{s.focus}</p>
                  )}
                </div>
                <button onClick={() => cycleStatus(s)}>
                  <span className={`chip ${statusMeta[s.status].cls}`}>
                    {statusMeta[s.status].label}
                  </span>
                </button>
              </div>
              {s.plannedExercises && (
                <p className="whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                  {s.plannedExercises}
                </p>
              )}
              <button
                onClick={() => remove(s.id)}
                className="text-xs font-semibold text-red-500"
              >
                Usuń
              </button>
            </div>
          ))}
        </div>
      )}

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={`Plan na ${formatDatePl(selected, 'd MMM')}`}
      >
        <div className="space-y-4">
          <div>
            <label className="label">Nazwa</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="np. Trening nóg"
            />
          </div>
          <div>
            <label className="label">Partia / cel</label>
            <input
              className="input"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              placeholder="np. Nogi, Push, Cardio"
            />
          </div>
          <div>
            <label className="label">Plan ćwiczeń</label>
            <textarea
              className="input min-h-[100px]"
              value={plannedExercises}
              onChange={(e) => setPlannedExercises(e.target.value)}
              placeholder={'Przysiady 4x8\nWykroki 3x12\n...'}
            />
          </div>
          <button onClick={save} className="btn-primary w-full">
            Zapisz w harmonogramie
          </button>
        </div>
      </Sheet>
    </div>
  )
}
