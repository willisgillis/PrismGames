export type DayKey = 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'SU'

export type DayStatus = 'completed' | 'missed' | 'current' | 'upcoming'

export interface DayProgress {
  day: DayKey
  status: DayStatus
}

export interface Game {
  slug: string
  title: string
  description: string
  color: string
  image?: string
  status: 'active' | 'coming-soon'
  progress: DayProgress[]
}

export interface Testimonial {
  quote: string
  gameName: string
  author: string
  detail: string
}
