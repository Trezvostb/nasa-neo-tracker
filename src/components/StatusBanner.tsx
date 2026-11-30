import type { RequestState } from '../types/neo';
import styles from './StatusBanner.module.css';

interface StatusBannerProps {
  requestState: RequestState;
  storageWarning: string | null;
  onLoadCached?: () => void;
}

export function StatusBanner({
  requestState,
  storageWarning,
  onLoadCached,
}: StatusBannerProps) {
  const showLoading = requestState.status === 'loading';
  const showError = requestState.status === 'error';
  const showEmpty = requestState.status === 'empty';
  const showCachedNotice =
    requestState.status === 'cached' && requestState.notice !== null;

  if (!showLoading && !showError && !showEmpty && !showCachedNotice && !storageWarning) {
    return null;
  }

  return (
    <div className={styles.stack}>
      {showLoading && (
        <div
          className={`${styles.banner} ${styles.bannerLoading}`}
          role="status"
          aria-live="polite"
        >
          <span className={`${styles.tag} ${styles.tagLoading}`}>Loading</span>
          <p className={styles.message}>
            Fetching Near-Earth Objects for {requestState.requestedDate} from NASA NeoWs API…
          </p>
        </div>
      )}

      {showError && (
        <div
          className={`${styles.banner} ${styles.bannerError}`}
          role="alert"
        >
          <div className={styles.row}>
            <div className={styles.content}>
              <span className={`${styles.tag} ${styles.tagError}`}>Fetch Error</span>
              <p className={styles.message}>{requestState.message}</p>
            </div>
            {requestState.recoveryAvailable &&
              requestState.recoveryDate &&
              onLoadCached && (
                <button
                  type="button"
                  className={styles.recoveryButton}
                  onClick={onLoadCached}
                >
                  Load cached data ({requestState.recoveryDate})
                </button>
              )}
          </div>
        </div>
      )}

      {showEmpty && (
        <div
          className={`${styles.banner} ${styles.bannerWarning}`}
          role="status"
          aria-live="polite"
        >
          <span className={`${styles.tag} ${styles.tagWarning}`}>No Results</span>
          <p className={styles.message}>{requestState.message}</p>
        </div>
      )}

      {showCachedNotice && (
        <div
          className={`${styles.banner} ${styles.bannerWarning}`}
          role="status"
          aria-live="polite"
        >
          <span className={`${styles.tag} ${styles.tagWarning}`}>
            No Results — Cached Fallback
          </span>
          <p className={styles.message}>{requestState.notice}</p>
        </div>
      )}

      {storageWarning && (
        <div
          className={`${styles.banner} ${styles.bannerWarning}`}
          role="status"
          aria-live="polite"
        >
          <span className={`${styles.tag} ${styles.tagWarning}`}>
            Storage Warning
          </span>
          <p className={styles.message}>{storageWarning}</p>
        </div>
      )}
    </div>
  );
}
