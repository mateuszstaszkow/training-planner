import { useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { format, parseISO } from 'date-fns'
import { useCollection } from '../hooks/useCollection'
import { EmptyState, Sheet, Stat } from '../components/ui'
import { HeartIcon, PlusIcon, TrashIcon } from '../components/Icons'
import { formatDatePl, todayISO } from '../lib/format'
import type { BodyMetric } from '../types'

export default function Body() {
  const { items, add, remove } = useCollection<BodyMetric>(
    'bodyMetrics',
    'date',
    'desc',
  )
  const [open, setOpen] = useState(false)

  const [date, setDate] = useState(todayISO())
  const [heightCm, setHeightCm] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [bodyFatPct, setBodyFatPct] = useState('')
  const [muscleMassPct, setMuscleMassPct] = useState('')
  const [waterPct, setWaterPct] = useState('')
  const [waistCm, setWaistCm] = useState('')
  const [notes, setNotes] = useState('')

  const latest = items[0]
  const num = (v: string) => (v === '' ? undefined : Number(v))

  async function save() {
    await add({
      date,
      heightCm: num(heightCm),
      weightKg: num(weightKg),
      bodyFatPct: num(bodyFatPct),
      muscleMassPct: num(muscleMassPct),
      waterPct: num(waterPct),
      waistCm: num(waistCm),
      notes: notes.trim() || undefined,
      createdAt: Date.now(),
    })
    setHeightCm('')
    setWeightKg('')
    setBodyFatPct('')
    setMuscleMassPct('')
    setWaterPct('')
    setWaistCm('')
    setNotes('')
    setOpen(false)
  }

  const chartData = [...items]
    .reverse()
    .filter((m) => m.weightKg != null)
    .map((m) => ({
      date: format(parseISO(m.date), 'dd.MM'),
      waga: m.weightKg,
      tkanka: m.bodyFatPct,
      mięśnie: m.muscleMassPct,
    }))

  return (
    <div className="space-y-4">
      <button onClick={() => setOpen(true)} className="btn-primary w-full">
        <PlusIcon className="h-5 w-5" /> Dodaj pomiar
      </button>

      {latest && (
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Waga" value={latest.weightKg ?? '—'} sub="kg" />
          <Stat
            label="Tk. tłuszcz."
            value={latest.bodyFatPct ?? '—'}
            sub="%"
          />
          <Stat
            label="Tk. mięśn."
            value={latest.muscleMassPct ?? '—'}
            sub="%"
          />
          <Stat label="Wzrost" value={latest.heightCm ?? '—'} sub="cm" />
          <Stat label="Woda" value={latest.waterPct ?? '—'} sub="%" />
          <Stat label="Talia" value={latest.waistCm ?? '—'} sub="cm" />
        </div>
      )}

      {chartData.length > 1 && (
        <div className="card">
          <p className="mb-3 font-bold">Postęp</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ left: -20, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="waga"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="tkanka"
                stroke="#f97316"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="mięśnie"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-2 flex justify-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-brand-600" /> Waga
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-orange-500" /> Tłuszcz
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Mięśnie
            </span>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={<HeartIcon className="h-10 w-10" />}
          title="Brak pomiarów"
          subtitle="Zapisz wzrost, wagę i skład ciała, aby śledzić zmiany."
        />
      ) : (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-600">Historia</p>
          {items.map((m) => (
            <div key={m.id} className="card flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{formatDatePl(m.date)}</p>
                <p className="text-xs text-slate-500">
                  {[
                    m.weightKg != null && `${m.weightKg} kg`,
                    m.bodyFatPct != null && `tł. ${m.bodyFatPct}%`,
                    m.muscleMassPct != null && `mięś. ${m.muscleMassPct}%`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {m.notes && (
                  <p className="mt-0.5 text-xs text-slate-400">{m.notes}</p>
                )}
              </div>
              <button
                onClick={() => remove(m.id)}
                className="text-slate-300 hover:text-red-500"
                aria-label="Usuń pomiar"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Sheet open={open} onClose={() => setOpen(false)} title="Nowy pomiar">
        <div className="space-y-4">
          <div>
            <label className="label">Data</label>
            <input
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Wzrost (cm)</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Waga (kg)</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Tk. tłuszczowa (%)</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={bodyFatPct}
                onChange={(e) => setBodyFatPct(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Tk. mięśniowa (%)</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={muscleMassPct}
                onChange={(e) => setMuscleMassPct(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Woda (%)</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={waterPct}
                onChange={(e) => setWaterPct(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Talia (cm)</label>
              <input
                type="number"
                inputMode="decimal"
                className="input"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="label">Notatki</label>
            <textarea
              className="input min-h-[64px]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <button onClick={save} className="btn-primary w-full">
            Zapisz pomiar
          </button>
        </div>
      </Sheet>
    </div>
  )
}
