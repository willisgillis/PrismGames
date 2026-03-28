import { games } from '../../data/games'
import GameCard from './GameCard'
import styles from '../../styles/components/GameCardStrip.module.css'

export default function GameCardStrip() {
  return (
    <section className={styles.section}>
      <div className={styles.strip}>
        {games.map((game) => (
          <GameCard key={game.slug} game={game} />
        ))}
      </div>
    </section>
  )
}
