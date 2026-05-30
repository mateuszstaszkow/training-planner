import { Link } from 'react-router-dom'
import { useCollection } from '../hooks/useCollection'
import { useProfile } from '../hooks/useProfile'
import { Stat, ProgressBar } from '../components/ui'
import { formatDatePl, todayISO } from '../lib/format'
import type {
  BodyMetric,
  Goal,
  Meal,
  ScheduledTraining,
  Supplement,
} from '../types'

export default function Dashboard() {
  const { profile } = useProfile()
  const today = todayISO()

  const schedule = useCollection<ScheduledTraining>('schedule', 'date', 'asc')
  const meals = useCollection<Meal>('meals')
  const body = useCollection<BodyMetric>('bodyMetrics', 'date', 'desc')
  const goals = useCollection<Goal>('goals')
  const supplements = useCollection<Supplement>('supplements', 'createdAt', 'asc')

  const todaysTraining = schedule.items.filter((s) => s.date === today)
  const todaysMeals = meals.items.filter((m) => m.date === today)
  const totals = todaysMeals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + (m.kcal || 0),
      protein: acc.protein + (m.proteinG || 0),
      carbs: acc.carbs + (m.carbsG || 0),
      fat: acc.fat + (m.fatG || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
  const kcalTarget = profile.dailyKcalTarget || 0
  const latestWeight = body.items[0]?.weightKg
  const activeGoals = goals.items.filter((g) => !g.done)
  const greeting = profile.displayName || 'Sportowcu'

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white shadow-lg">
        <p className="text-sm text-brand-100">{formatDatePl(today)}</p>
        <h2 className="mt-0.5 text-2xl font-extrabold">Cześć, {greeting}! 💪</h2>
        <p className="mt-1 text-sm text-brand-100">
          {todaysTraining.length
            ? `Na dziś masz w planie ${todaysTraining.length} ${
                todaysTraining.length === 1 ? 'trening' : 'treningi'
              }.`
            : 'Brak zaplanowanego treningu na dziś.'}
        </p>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-bold">Plan na dziś</h3>
          <Link to="/harmonogram" className="text-sm font-semibold text-brand-600">
            Zobacz plan
          </Link>
        </div>
        {todaysTraining.length === 0 ? (
          <div className="card text-sm text-slate-500">
            Nic nie zaplanowane. Dodaj trening w zakładce{' '}
            <Link to="/harmonogram" className="font-semibold text-brand-600">
              Plan
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-2">
            {todaysTraining.map((t) => (
              <div key={t.id} className="card flex items-center justify-between">
                <div>
                  <p className="font-semibold">{t.title}</p>
                  {t.focus && (
                    <p className="text-xs text-slate-500">{t.focus}</p>
                  )}
                </div>
                <span
                  className={`chip ${
                    t.status === 'done'
                      ? 'bg-emerald-100 text-emerald-700'
                      : t.status === 'skipped'
                        ? 'bg-slate-100 text-slate-500'
                        : 'bg-brand-100 text-brand-700'
                  }`}
                >
                  {t.status === 'done'
                    ? 'Wykonany'
                    : t.status === 'skipped'
                      ? 'Pominięty'
                      : 'Zaplanowany'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-bold">Dieta dziś</h3>
          <Link to="/odzywianie" className="text-sm font-semibold text-brand-600">
            Dodaj posiłek
          </Link>
        </div>
        <div className="card space-y-3">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-extrabold">{totals.kcal}</p>
              <p className="text-xs text-slate-500">
                kcal {kcalTarget ? `z ${kcalTarget}` : '(ustaw cel w profilu)'}
              </p>
            </div>
            <div className="text-right text-xs text-slate-500">
              <p>B: {totals.protein} g</p>
              <p>W: {totals.carbs} g</p>
              <p>T: {totals.fat} g</p>
            </div>
          </div>
          {kcalTarget > 0 && (
            <ProgressBar value={(totals.kcal / kcalTarget) * 100} />
          )}
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2">
        <Stat
          label="Waga"
          value={latestWeight ? `${latestWeight}` : '—'}
          sub={latestWeight ? 'kg' : 'brak danych'}
        />
        <Stat label="Aktywne cele" value={activeGoals.length} sub="w trakcie" />
        <Stat
          label="Suplementy"
          value={supplements.items.length}
          sub="na liście"
        />
      </section>

      {supplements.items.length > 0 && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-bold">Suplementacja dziś</h3>
            <Link
              to="/odzywianie"
              className="text-sm font-semibold text-brand-600"
            >
              Zarządzaj
            </Link>
          </div>
          <div className="card flex flex-wrap gap-2">
            {supplements.items.map((s) => {
              const taken = s.takenDates?.includes(today)
              return (
                <span
                  key={s.id}
                  className={`chip ${
                    taken
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {taken ? '✓ ' : ''}
                  {s.name}
                </span>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
