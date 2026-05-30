import { useState } from 'react'
import { useCollection } from '../hooks/useCollection'
import { useProfile } from '../hooks/useProfile'
import { EmptyState, Sheet } from '../components/ui'
import { DumbbellIcon, PlusIcon, ShareIcon, TrashIcon } from '../components/Icons'
import {
  difficultyColors,
  difficultyLabels,
  formatDatePl,
  todayISO,
  uid,
} from '../lib/format'
import type { Difficulty, ExerciseEntry, Workout } from '../types'

const emptyExercise = (): ExerciseEntry => ({
  id: uid(),
  name: '',
  sets: 3,
  reps: 10,
  weightKg: undefined,
})

export default function Workouts() {
  const { items, add, update, remove } = useCollection<Workout>('workouts')
  const { profile } = useProfile()
  const [open, setOpen] = useState(false)

  const [date, setDate] = useState(todayISO())
  const [title, setTitle] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty>(3)
  const [durationMin, setDurationMin] = useState<string>('')
  const [notes, setNotes] = useState('')
  const [exercises, setExercises] = useState<ExerciseEntry[]>([emptyExercise()])

  function resetForm() {
    setDate(todayISO())
    setTitle('')
    setDifficulty(3)
    setDurationMin('')
    setNotes('')
    setExercises([emptyExercise()])
  }

  function updateExercise(id: string, patch: Partial<ExerciseEntry>) {
    setExercises((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    )
  }

  async function save() {
    const cleaned = exercises.filter((e) => e.name.trim())
    await add({
      date,
      title: title.trim() || 'Trening',
      exercises: cleaned,
      difficulty,
      durationMin: durationMin ? Number(durationMin) : undefined,
      notes: notes.trim() || undefined,
      sharedWithTrainer: false,
      createdAt: Date.now(),
    })
    resetForm()
    setOpen(false)
  }

  function shareWithTrainer(w: Workout) {
    const lines = [
      `Trening: ${w.title}`,
      `Data: ${formatDatePl(w.date, 'd MMM yyyy')}`,
      `Trudność: ${difficultyLabels[w.difficulty]} (${w.difficulty}/5)`,
      w.durationMin ? `Czas: ${w.durationMin} min` : '',
      '',
      'Ćwiczenia:',
      ...w.exercises.map(
        (e) =>
          `• ${e.name}: ${e.sets} x ${e.reps}${
            e.weightKg ? ` @ ${e.weightKg} kg` : ''
          }`,
      ),
      w.notes ? `\nNotatki: ${w.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n')

    const subject = encodeURIComponent(`Raport treningu — ${w.title}`)
    const body = encodeURIComponent(lines)
    const to = profile.trainerEmail ?? ''
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`
    update(w.id, { sharedWithTrainer: true })
  }

  return (
    <div className="space-y-4">
      <button onClick={() => setOpen(true)} className="btn-primary w-full">
        <PlusIcon className="h-5 w-5" /> Zapisz trening
      </button>

      {!profile.trainerEmail && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
          Dodaj e-mail trenerki w{' '}
          <span className="font-semibold">Profilu</span>, aby szybciej wysyłać
          raporty.
        </p>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={<DumbbellIcon className="h-10 w-10" />}
          title="Brak zapisanych treningów"
          subtitle="Zapisz pierwszy trening i wyślij wynik trenerce."
        />
      ) : (
        <div className="space-y-3">
          {items.map((w) => (
            <div key={w.id} className="card space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold">{w.title}</p>
                  <p className="text-xs text-slate-500">
                    {formatDatePl(w.date)}
                    {w.durationMin ? ` · ${w.durationMin} min` : ''}
                  </p>
                </div>
                <span className={`chip ${difficultyColors[w.difficulty]}`}>
                  {difficultyLabels[w.difficulty]}
                </span>
              </div>

              {w.exercises.length > 0 && (
                <ul className="divide-y divide-slate-100 rounded-xl bg-slate-50">
                  {w.exercises.map((e) => (
                    <li
                      key={e.id}
                      className="flex items-center justify-between px-3 py-2 text-sm"
                    >
                      <span className="font-medium">{e.name}</span>
                      <span className="text-slate-500">
                        {e.sets} × {e.reps}
                        {e.weightKg ? ` · ${e.weightKg} kg` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {w.notes && (
                <p className="text-sm text-slate-600">📝 {w.notes}</p>
              )}

              <div className="flex items-center gap-2">
                <button
                  onClick={() => shareWithTrainer(w)}
                  className="btn-primary flex-1"
                >
                  <ShareIcon className="h-4 w-4" />
                  {w.sharedWithTrainer ? 'Wyślij ponownie' : 'Wyślij trenerce'}
                </button>
                <button
                  onClick={() => remove(w.id)}
                  className="btn-danger"
                  aria-label="Usuń"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
              {w.sharedWithTrainer && (
                <p className="text-xs font-medium text-emerald-600">
                  ✓ Wysłano do trenerki
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <Sheet open={open} onClose={() => setOpen(false)} title="Nowy trening">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Data</label>
              <input
                type="date"
                className="input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Czas (min)</label>
              <input
                type="number"
                inputMode="numeric"
                className="input"
                value={durationMin}
                onChange={(e) => setDurationMin(e.target.value)}
                placeholder="np. 60"
              />
            </div>
          </div>

          <div>
            <label className="label">Nazwa treningu</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="np. Push — klatka i barki"
            />
          </div>

          <div>
            <label className="label">Jak było ciężko?</label>
            <div className="grid grid-cols-5 gap-1.5">
              {([1, 2, 3, 4, 5] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`rounded-xl py-2 text-sm font-bold transition ${
                    difficulty === d
                      ? difficultyColors[d] + ' ring-2 ring-offset-1 ring-current'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {difficultyLabels[difficulty]}
            </p>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="label mb-0">Ćwiczenia</label>
              <button
                type="button"
                onClick={() => setExercises((p) => [...p, emptyExercise()])}
                className="text-sm font-semibold text-brand-600"
              >
                + Dodaj
              </button>
            </div>
            <div className="space-y-3">
              {exercises.map((e) => (
                <div
                  key={e.id}
                  className="rounded-xl border border-slate-200 p-3"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <input
                      className="input"
                      value={e.name}
                      onChange={(ev) =>
                        updateExercise(e.id, { name: ev.target.value })
                      }
                      placeholder="Nazwa ćwiczenia"
                    />
                    {exercises.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExercises((p) => p.filter((x) => x.id !== e.id))
                        }
                        className="text-slate-400"
                        aria-label="Usuń ćwiczenie"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="label">Serie</label>
                      <input
                        type="number"
                        inputMode="numeric"
                        className="input"
                        value={e.sets}
                        onChange={(ev) =>
                          updateExercise(e.id, { sets: Number(ev.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <label className="label">Powt.</label>
                      <input
                        type="number"
                        inputMode="numeric"
                        className="input"
                        value={e.reps}
                        onChange={(ev) =>
                          updateExercise(e.id, { reps: Number(ev.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <label className="label">Ciężar</label>
                      <input
                        type="number"
                        inputMode="decimal"
                        className="input"
                        value={e.weightKg ?? ''}
                        onChange={(ev) =>
                          updateExercise(e.id, {
                            weightKg: ev.target.value
                              ? Number(ev.target.value)
                              : undefined,
                          })
                        }
                        placeholder="kg"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Notatki dla trenerki</label>
            <textarea
              className="input min-h-[72px]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Samopoczucie, kontuzje, uwagi…"
            />
          </div>

          <button onClick={save} className="btn-primary w-full">
            Zapisz trening
          </button>
        </div>
      </Sheet>
    </div>
  )
}
