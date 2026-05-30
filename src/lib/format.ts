import { format, parseISO } from 'date-fns'
import { pl } from 'date-fns/locale'

export const todayISO = () => format(new Date(), 'yyyy-MM-dd')

export function formatDatePl(iso: string, pattern = 'EEEE, d MMM yyyy') {
  try {
    return format(parseISO(iso), pattern, { locale: pl })
  } catch {
    return iso
  }
}

export function uid() {
  return Math.random().toString(36).slice(2, 10)
}

export const difficultyLabels: Record<number, string> = {
  1: 'Bardzo łatwo',
  2: 'Łatwo',
  3: 'Średnio',
  4: 'Ciężko',
  5: 'Maksymalnie',
}

export const difficultyColors: Record<number, string> = {
  1: 'bg-emerald-100 text-emerald-700',
  2: 'bg-lime-100 text-lime-700',
  3: 'bg-amber-100 text-amber-700',
  4: 'bg-orange-100 text-orange-700',
  5: 'bg-red-100 text-red-700',
}
