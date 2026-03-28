import { games } from '../../data/games'
import { usePlayerStats } from '../../hooks/usePlayerStats'
import GameCard from './GameCard'
import styles from '../../styles/components/GameCardStrip.module.css'

export default function GameCardStrip() {
  const { getWeekProgress } = usePlayerStats()

  return (
    <section className={styles.section}>
      <div className={styles.strip}>
        {games.map((game) => (
          <GameCard
            key={game.slug}
            game={game}
            liveProgress={game.slug === 'facets' ? getWeekProgress() : undefined}
          />
        ))}
      </div>
    </section>
  )
}
