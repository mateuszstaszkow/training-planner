import { useState } from 'react'
import { useCollection } from '../hooks/useCollection'
import { EmptyState, ProgressBar, Sheet } from '../components/ui'
import { PlusIcon, TargetIcon, TrashIcon } from '../components/Icons'
import { formatDatePl } from '../lib/format'
import type { Goal } from '../types'

function progress(g: Goal): number {
  if (
    g.startValue == null ||
    g.targetValue == null ||
    g.currentValue == null ||
    g.startValue === g.targetValue
  )
    return g.done ? 100 : 0
  const pct =
    ((g.currentValue - g.startValue) / (g.targetValue - g.startValue)) * 100
  return Math.max(0, Math.min(100, pct))
}

export default function Goals() {
  const { items, add, update, remove } = useCollection<Goal>('goals')
  const [open, setOpen] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [metric, setMetric] = useState('')
  const [unit, setUnit] = useState('')
  const [startValue, setStartValue] = useState('')
  const [targetValue, setTargetValue] = useState('')
  const [deadline, setDeadline] = useState('')

  function num(v: string) {
    return v === '' ? undefined : Number(v)
  }

  async function save() {
    const start = num(startValue)
    await add({
      title: title.trim() || 'Cel',
      description: description.trim() || undefined,
      metric: metric.trim() || undefined,
      unit: unit.trim() || undefined,
      startValue: start,
      targetValue: num(targetValue),
      currentValue: start,
      deadline: deadline || undefined,
      done: false,
      createdAt: Date.now(),
    })
    setTitle('')
    setDescription('')
    setMetric('')
    setUnit('')
    setStartValue('')
    setTargetValue('')
    setDeadline('')
    setOpen(false)
  }

  return (
    <div className="space-y-4">
      <button onClick={() => setOpen(true)} className="btn-primary w-full">
        <PlusIcon className="h-5 w-5" /> Nowy cel
      </button>

      {items.length === 0 ? (
        <EmptyState
          icon={<TargetIcon className="h-10 w-10" />}
          title="Brak celów"
          subtitle="Wyznacz długoterminowy cel i śledź postęp."
        />
      ) : (
        <div className="space-y-3">
          {items.map((g) => (
            <div key={g.id} className="card space-y-3">
              <div className="flex items-start justify-between">
                <div className="pr-3">
                  <p className={`font-bold ${g.done ? 'text-slate-400 line-through' : ''}`}>
                    {g.title}
                  </p>
                  {g.description && (
                    <p className="text-sm text-slate-500">{g.description}</p>
                  )}
                  {g.deadline && (
                    <p className="mt-0.5 text-xs text-slate-400">
                      Termin: {formatDatePl(g.deadline, 'd MMM yyyy')}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => remove(g.id)}
                  className="text-slate-300 hover:text-red-500"
                  aria-label="Usuń cel"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>

              {g.targetValue != null && (
                <div className="space-y-1.5">
                  <ProgressBar value={progress(g)} />
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {g.metric ? `${g.metric}: ` : ''}
                      {g.currentValue ?? g.startValue ?? 0} {g.unit}
                    </span>
                    <span className="font-semibold">
                      Cel: {g.targetValue} {g.unit}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      inputMode="decimal"
                      className="input py-1.5 text-sm"
                      defaultValue={g.currentValue ?? ''}
                      placeholder="Aktualna wartość"
                      onBlur={(e) =>
                        e.target.value !== '' &&
                        update(g.id, { currentValue: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
              )}

              <button
                onClick={() => update(g.id, { done: !g.done })}
                className={g.done ? 'btn-ghost w-full' : 'btn-primary w-full'}
              >
                {g.done ? 'Cofnij ukończenie' : 'Oznacz jako osiągnięty 🎉'}
              </button>
            </div>
          ))}
        </div>
      )}

      <Sheet open={open} onClose={() => setOpen(false)} title="Nowy cel">
        <div className="space-y-4">
          <div>
            <label className="label">Cel</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="np. Martwy ciąg 180 kg"
            />
          </div>
          <div>
            <label className="label">Opis</label>
            <textarea
              className="input min-h-[64px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Dlaczego to ważne, jak chcesz to osiągnąć…"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Mierzony parametr</label>
              <input
                className="input"
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
                placeholder="np. Ciężar"
              />
            </div>
            <div>
              <label className="label">Jednostka</label>
              <input
                className="input"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="kg, cm, %"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Wartość startowa</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={startValue}
                onChange={(e) => setStartValue(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Wartość docelowa</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="label">Termin</label>
            <input
              type="date"
              className="input"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
          <button onClick={save} className="btn-primary w-full">
            Zapisz cel
          </button>
        </div>
      </Sheet>
    </div>
  )
}
