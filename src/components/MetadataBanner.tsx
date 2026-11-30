import styles from './MetadataBanner.module.css';

interface MetadataBannerProps {
  requestedDate: string;
  fetchedAt: string;
  isCached: boolean;
  cachedDate?: string;
}

function formatFetchedTimestamp(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(date);
}

export function MetadataBanner({
  requestedDate,
  fetchedAt,
  isCached,
  cachedDate,
}: MetadataBannerProps) {
  const formattedTime = formatFetchedTimestamp(fetchedAt);

  return (
    <section
      className={`${styles.banner} ${isCached ? styles.bannerCached : ''}`}
      aria-label="Response metadata"
    >
      <div className={styles.topRow}>
        <span className={styles.source}>Source: NASA NeoWs API</span>
        <span
          className={`${styles.modeBadge} ${
            isCached ? styles.modeCached : styles.modeLive
          }`}
        >
          {isCached ? 'Cached Data' : 'Live Response'}
        </span>
      </div>

      <div className={styles.details}>
        {isCached && cachedDate ? (
          <span>
            Cached dataset date:{' '}
            <strong className={styles.detailValue}>{cachedDate}</strong>
          </span>
        ) : (
          <span>
            Requested date:{' '}
            <strong className={styles.detailValue}>{requestedDate}</strong>
          </span>
        )}

        {isCached && requestedDate !== cachedDate && (
          <span>
            Selected date:{' '}
            <strong className={styles.detailValue}>{requestedDate}</strong>
          </span>
        )}

        <span>
          Fetched:{' '}
          <time className={styles.detailValue} dateTime={fetchedAt}>
            {formattedTime}
          </time>
        </span>
      </div>
    </section>
  );
}
