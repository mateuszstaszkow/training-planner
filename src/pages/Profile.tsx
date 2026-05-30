import { useEffect, useState } from 'react'
import { useProfile } from '../hooks/useProfile'

export default function Profile() {
  const { profile, save } = useProfile()

  const [displayName, setDisplayName] = useState('')
  const [trainerEmail, setTrainerEmail] = useState('')
  const [dailyKcalTarget, setDailyKcalTarget] = useState('')
  const [proteinTargetG, setProteinTargetG] = useState('')
  const [carbsTargetG, setCarbsTargetG] = useState('')
  const [fatTargetG, setFatTargetG] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setDisplayName(profile.displayName ?? '')
    setTrainerEmail(profile.trainerEmail ?? '')
    setDailyKcalTarget(profile.dailyKcalTarget?.toString() ?? '')
    setProteinTargetG(profile.proteinTargetG?.toString() ?? '')
    setCarbsTargetG(profile.carbsTargetG?.toString() ?? '')
    setFatTargetG(profile.fatTargetG?.toString() ?? '')
  }, [profile])

  const num = (v: string) => (v === '' ? undefined : Number(v))

  async function onSave() {
    await save({
      displayName: displayName.trim() || undefined,
      trainerEmail: trainerEmail.trim() || undefined,
      dailyKcalTarget: num(dailyKcalTarget),
      proteinTargetG: num(proteinTargetG),
      carbsTargetG: num(carbsTargetG),
      fatTargetG: num(fatTargetG),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-4">
      <div className="card flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-brand-100 text-brand-700">
          <span className="font-bold">
            {(displayName || '?').slice(0, 1).toUpperCase()}
          </span>
        </div>
        <div className="min-w-0">
          <p className="truncate font-bold">{displayName || 'Sportowiec'}</p>
          <p className="truncate text-sm text-slate-500">
            Dane zapisywane lokalnie w tej przeglądarce
          </p>
        </div>
      </div>

      <div className="card space-y-4">
        <p className="font-bold">Dane</p>
        <div>
          <label className="label">Imię</label>
          <input
            className="input"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div>
          <label className="label">E-mail trenerki</label>
          <input
            type="email"
            className="input"
            value={trainerEmail}
            onChange={(e) => setTrainerEmail(e.target.value)}
            placeholder="trenerka@example.com"
          />
          <p className="mt-1 text-xs text-slate-400">
            Na ten adres wyślesz raporty treningów.
          </p>
        </div>
      </div>

      <div className="card space-y-4">
        <p className="font-bold">Cele dzienne (dieta)</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Kalorie (kcal)</label>
            <input
              type="number"
              inputMode="numeric"
              className="input"
              value={dailyKcalTarget}
              onChange={(e) => setDailyKcalTarget(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Białko (g)</label>
            <input
              type="number"
              inputMode="numeric"
              className="input"
              value={proteinTargetG}
              onChange={(e) => setProteinTargetG(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Węglowodany (g)</label>
            <input
              type="number"
              inputMode="numeric"
              className="input"
              value={carbsTargetG}
              onChange={(e) => setCarbsTargetG(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Tłuszcze (g)</label>
            <input
              type="number"
              inputMode="numeric"
              className="input"
              value={fatTargetG}
              onChange={(e) => setFatTargetG(e.target.value)}
            />
          </div>
        </div>
      </div>

      <button onClick={onSave} className="btn-primary w-full">
        {saved ? 'Zapisano ✓' : 'Zapisz zmiany'}
      </button>
    </div>
  )
}
