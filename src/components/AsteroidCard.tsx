import type { Asteroid } from '../types/neo';
import styles from './AsteroidCard.module.css';

interface AsteroidCardProps {
  asteroid: Asteroid;
}

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function AsteroidCard({ asteroid }: AsteroidCardProps) {
  const hazardLabel = asteroid.isPotentiallyHazardous ? 'Hazardous' : 'Safe';

  return (
    <article
      className={`${styles.card} ${
        asteroid.isPotentiallyHazardous ? styles.cardHazardous : ''
      }`}
    >
      <div className={styles.header}>
        <h3 className={styles.name}>{asteroid.name}</h3>
        <span
          className={`${styles.badge} ${
            asteroid.isPotentiallyHazardous ? styles.badgeHazardous : styles.badgeSafe
          }`}
        >
          <span aria-hidden="true">
            {asteroid.isPotentiallyHazardous ? '!' : '✓'}
          </span>
          <span>{hazardLabel}</span>
        </span>
      </div>

      <dl className={styles.metrics}>
        <div className={styles.metricItem}>
          <dt className={styles.metricLabel}>Estimated Diameter</dt>
          <dd className={styles.metricValue}>
            {formatNumber(asteroid.estimatedDiameterMinMeters)} –{' '}
            {formatNumber(asteroid.estimatedDiameterMaxMeters)} m
          </dd>
        </div>

        <div className={styles.metricItem}>
          <dt className={styles.metricLabel}>Relative Velocity</dt>
          <dd className={styles.metricValue}>
            {formatNumber(asteroid.relativeVelocityKmh)} km/h
          </dd>
        </div>

        <div className={styles.metricItem}>
          <dt className={styles.metricLabel}>Miss Distance</dt>
          <dd className={styles.metricValue}>
            {formatNumber(asteroid.missDistanceKm)} km
          </dd>
        </div>
      </dl>
    </article>
  );
}
