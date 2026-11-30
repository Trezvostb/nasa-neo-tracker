import type { Asteroid } from '../types/neo';
import { AsteroidCard } from './AsteroidCard';
import styles from './AsteroidList.module.css';

interface AsteroidListProps {
  asteroids: Asteroid[];
}

export function AsteroidList({ asteroids }: AsteroidListProps) {
  return (
    <section className={styles.section} aria-labelledby="neo-results-heading">
      <div className={styles.sectionHeader}>
        <h2 id="neo-results-heading" className={styles.heading}>
          Near-Earth Objects
        </h2>
        <span className={styles.count}>
          {asteroids.length} {asteroids.length === 1 ? 'asteroid' : 'asteroids'}
        </span>
      </div>
      <ul className={styles.list}>
        {asteroids.map((asteroid) => (
          <li key={asteroid.id}>
            <AsteroidCard asteroid={asteroid} />
          </li>
        ))}
      </ul>
    </section>
  );
}
