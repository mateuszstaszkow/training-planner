import { useState } from 'react'
import { useCollection } from '../hooks/useCollection'
import { useProfile } from '../hooks/useProfile'
import { EmptyState, ProgressBar, Sheet } from '../components/ui'
import { AppleIcon, PlusIcon, TrashIcon } from '../components/Icons'
import { formatDatePl, todayISO } from '../lib/format'
import type { Meal, Supplement, SupplementTime } from '../types'

const supplementTimes: SupplementTime[] = ['rano', 'południe', 'wieczór', 'trening']

export default function Nutrition() {
  const { profile } = useProfile()
  const meals = useCollection<Meal>('meals')
  const supplements = useCollection<Supplement>('supplements', 'createdAt', 'asc')

  const [date, setDate] = useState(todayISO())
  const [tab, setTab] = useState<'posilki' | 'suplementy'>('posilki')

  const [mealOpen, setMealOpen] = useState(false)
  const [name, setName] = useState('')
  const [time, setTime] = useState('')
  const [kcal, setKcal] = useState('')
  const [proteinG, setProteinG] = useState('')
  const [carbsG, setCarbsG] = useState('')
  const [fatG, setFatG] = useState('')

  const [suppOpen, setSuppOpen] = useState(false)
  const [suppName, setSuppName] = useState('')
  const [suppDose, setSuppDose] = useState('')
  const [suppTime, setSuppTime] = useState<SupplementTime>('rano')

  const dayMeals = meals.items.filter((m) => m.date === date)
  const totals = dayMeals.reduce(
    (a, m) => ({
      kcal: a.kcal + (m.kcal || 0),
      protein: a.protein + (m.proteinG || 0),
      carbs: a.carbs + (m.carbsG || 0),
      fat: a.fat + (m.fatG || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )

  async function saveMeal() {
    await meals.add({
      date,
      name: name.trim() || 'Posiłek',
      time: time || undefined,
      kcal: Number(kcal) || 0,
      proteinG: Number(proteinG) || 0,
      carbsG: Number(carbsG) || 0,
      fatG: Number(fatG) || 0,
      createdAt: Date.now(),
    })
    setName('')
    setTime('')
    setKcal('')
    setProteinG('')
    setCarbsG('')
    setFatG('')
    setMealOpen(false)
  }

  async function saveSupp() {
    await supplements.add({
      name: suppName.trim() || 'Suplement',
      dose: suppDose.trim() || undefined,
      time: suppTime,
      takenDates: [],
      createdAt: Date.now(),
    })
    setSuppName('')
    setSuppDose('')
    setSuppTime('rano')
    setSuppOpen(false)
  }

  function toggleSupp(s: Supplement) {
    const taken = s.takenDates?.includes(date)
    const takenDates = taken
      ? s.takenDates.filter((d) => d !== date)
      : [...(s.takenDates ?? []), date]
    supplements.update(s.id, { takenDates })
  }

  const macroBars: { label: string; value: number; target?: number; color: string }[] = [
    { label: 'Białko', value: totals.protein, target: profile.proteinTargetG, color: 'bg-emerald-500' },
    { label: 'Węglow.', value: totals.carbs, target: profile.carbsTargetG, color: 'bg-amber-500' },
    { label: 'Tłuszcz', value: totals.fat, target: profile.fatTargetG, color: 'bg-orange-500' },
  ]

  return (
    <div className="space-y-4">
      <input
        type="date"
        className="input"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <div className="card space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-3xl font-extrabold">{totals.kcal}</p>
            <p className="text-xs text-slate-500">
              kcal{' '}
              {profile.dailyKcalTarget
                ? `z ${profile.dailyKcalTarget}`
                : '(ustaw cel w profilu)'}
            </p>
          </div>
          <p className="text-xs text-slate-400">{formatDatePl(date, 'd MMM')}</p>
        </div>
        {profile.dailyKcalTarget ? (
          <ProgressBar value={(totals.kcal / profile.dailyKcalTarget) * 100} />
        ) : null}
        <div className="grid grid-cols-3 gap-3 pt-1">
          {macroBars.map((m) => (
            <div key={m.label}>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-slate-500">{m.label}</span>
                <span className="font-bold">
                  {m.value}
                  {m.target ? `/${m.target}` : ''} g
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full ${m.color}`}
                  style={{
                    width: m.target
                      ? `${Math.min(100, (m.value / m.target) * 100)}%`
                      : m.value > 0
                        ? '100%'
                        : '0%',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        <button
          onClick={() => setTab('posilki')}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            tab === 'posilki' ? 'bg-white shadow text-brand-700' : 'text-slate-500'
          }`}
        >
          Posiłki
        </button>
        <button
          onClick={() => setTab('suplementy')}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            tab === 'suplementy'
              ? 'bg-white shadow text-brand-700'
              : 'text-slate-500'
          }`}
        >
          Suplementacja
        </button>
      </div>

      {tab === 'posilki' ? (
        <>
          <button onClick={() => setMealOpen(true)} className="btn-primary w-full">
            <PlusIcon className="h-5 w-5" /> Dodaj posiłek
          </button>
          {dayMeals.length === 0 ? (
            <EmptyState
              icon={<AppleIcon className="h-10 w-10" />}
              title="Brak posiłków tego dnia"
              subtitle="Dodaj posiłek i zliczaj kalorie oraz makro."
            />
          ) : (
            <div className="space-y-2">
              {dayMeals.map((m) => (
                <div
                  key={m.id}
                  className="card flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold">
                      {m.time ? `${m.time} · ` : ''}
                      {m.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      B {m.proteinG}g · W {m.carbsG}g · T {m.fatG}g
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">{m.kcal} kcal</span>
                    <button
                      onClick={() => meals.remove(m.id)}
                      className="text-slate-300 hover:text-red-500"
                      aria-label="Usuń posiłek"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <button onClick={() => setSuppOpen(true)} className="btn-primary w-full">
            <PlusIcon className="h-5 w-5" /> Dodaj suplement
          </button>
          {supplements.items.length === 0 ? (
            <EmptyState
              icon={<AppleIcon className="h-10 w-10" />}
              title="Brak suplementów"
              subtitle="Dodaj witaminy, elektrolity i odhaczaj przyjęcie."
            />
          ) : (
            <div className="space-y-3">
              {supplementTimes.map((slot) => {
                const list = supplements.items.filter((s) => s.time === slot)
                if (!list.length) return null
                return (
                  <div key={slot}>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {slot}
                    </p>
                    <div className="space-y-2">
                      {list.map((s) => {
                        const taken = s.takenDates?.includes(date)
                        return (
                          <div
                            key={s.id}
                            className="card flex items-center justify-between"
                          >
                            <button
                              onClick={() => toggleSupp(s)}
                              className="flex items-center gap-3 text-left"
                            >
                              <span
                                className={`grid h-6 w-6 place-items-center rounded-full border-2 text-xs ${
                                  taken
                                    ? 'border-emerald-500 bg-emerald-500 text-white'
                                    : 'border-slate-300 text-transparent'
                                }`}
                              >
                                ✓
                              </span>
                              <span>
                                <span className="block font-semibold">
                                  {s.name}
                                </span>
                                {s.dose && (
                                  <span className="block text-xs text-slate-500">
                                    {s.dose}
                                  </span>
                                )}
                              </span>
                            </button>
                            <button
                              onClick={() => supplements.remove(s.id)}
                              className="text-slate-300 hover:text-red-500"
                              aria-label="Usuń suplement"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      <Sheet open={mealOpen} onClose={() => setMealOpen(false)} title="Nowy posiłek">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="label">Nazwa</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="np. Owsianka z bananem"
              />
            </div>
            <div>
              <label className="label">Godzina</label>
              <input
                type="time"
                className="input"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Kalorie (kcal)</label>
              <input
                type="number"
                inputMode="numeric"
                className="input"
                value={kcal}
                onChange={(e) => setKcal(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Białko (g)</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={proteinG}
                onChange={(e) => setProteinG(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Węglowodany (g)</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={carbsG}
                onChange={(e) => setCarbsG(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Tłuszcze (g)</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={fatG}
                onChange={(e) => setFatG(e.target.value)}
              />
            </div>
          </div>
          <button onClick={saveMeal} className="btn-primary w-full">
            Zapisz posiłek
          </button>
        </div>
      </Sheet>

      <Sheet open={suppOpen} onClose={() => setSuppOpen(false)} title="Nowy suplement">
        <div className="space-y-4">
          <div>
            <label className="label">Nazwa</label>
            <input
              className="input"
              value={suppName}
              onChange={(e) => setSuppName(e.target.value)}
              placeholder="np. Witamina D3, Magnez, Elektrolity"
            />
          </div>
          <div>
            <label className="label">Dawka</label>
            <input
              className="input"
              value={suppDose}
              onChange={(e) => setSuppDose(e.target.value)}
              placeholder="np. 2000 IU, 400 mg, 1 saszetka"
            />
          </div>
          <div>
            <label className="label">Pora przyjmowania</label>
            <div className="grid grid-cols-4 gap-1.5">
              {supplementTimes.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSuppTime(t)}
                  className={`rounded-xl py-2 text-xs font-semibold capitalize transition ${
                    suppTime === t
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <button onClick={saveSupp} className="btn-primary w-full">
            Zapisz suplement
          </button>
        </div>
      </Sheet>
    </div>
  )
}
