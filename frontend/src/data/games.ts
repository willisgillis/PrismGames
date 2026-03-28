import type { Game } from '../types'

export const games: Game[] = [
  {
    slug: 'chromalink',
    title: 'ChromaLink',
    description: 'Connect colored nodes across the grid without crossing paths',
    color: '#fbbf24',
    status: 'active',
    progress: [
      { day: 'MO', status: 'completed' },
      { day: 'TU', status: 'completed' },
      { day: 'WE', status: 'completed' },
      { day: 'TH', status: 'completed' },
      { day: 'FR', status: 'completed' },
      { day: 'SA', status: 'current' },
      { day: 'SU', status: 'upcoming' },
    ],
  },
  {
    slug: 'refractions',
    title: 'Refractions',
    description: 'Rotate mirrors to guide light beams to every target',
    color: '#a78bfa',
    status: 'active',
    progress: [
      { day: 'MO', status: 'completed' },
      { day: 'TU', status: 'completed' },
      { day: 'WE', status: 'missed' },
      { day: 'TH', status: 'completed' },
      { day: 'FR', status: 'completed' },
      { day: 'SA', status: 'current' },
      { day: 'SU', status: 'upcoming' },
    ],
  },
  {
    slug: 'spectra',
    title: 'Spectra',
    description: 'Decode the hidden color sequence using logic and deduction',
    color: '#6ee7b7',
    status: 'coming-soon',
    progress: [
      { day: 'MO', status: 'upcoming' },
      { day: 'TU', status: 'upcoming' },
      { day: 'WE', status: 'upcoming' },
      { day: 'TH', status: 'upcoming' },
      { day: 'FR', status: 'upcoming' },
      { day: 'SA', status: 'upcoming' },
      { day: 'SU', status: 'upcoming' },
    ],
  },
]
