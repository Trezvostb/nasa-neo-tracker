import { useRef, useState } from 'react';
import { AsteroidList } from './components/AsteroidList';
import { DateForm } from './components/DateForm';
import { MetadataBanner } from './components/MetadataBanner';
import { StatusBanner } from './components/StatusBanner';
import { validateDate } from './services/dateValidator';
import {
  buildCachedRequestState,
  fetchAsteroidsForDate,
  getInitialNeoState,
} from './services/neoService';
import type { CachePayload, RequestState } from './types/neo';

export function App() {
  const [initialState] = useState(() => getInitialNeoState());
  const [dateInput, setDateInput] = useState<string>('');
  const [requestState, setRequestState] = useState<RequestState>(
    initialState.requestState,
  );
  const [cachedDataset, setCachedDataset] = useState<CachePayload | null>(
    initialState.cachedDataset,
  );
  const [storageWarning, setStorageWarning] = useState<string | null>(
    initialState.storageWarning,
  );
  const latestRequestIdRef = useRef(0);

  const validation = validateDate(dateInput);
  const isValid = validation.isValid;
  const validationError = validation.isValid ? null : validation.error;
  const isLoading = requestState.status === 'loading';

  const handleDateChange = (nextValue: string) => {
    setDateInput(nextValue);
    const nextValidation = validateDate(nextValue);

    if (requestState.status === 'idle' || requestState.status === 'invalid') {
      setRequestState(
        nextValidation.isValid
          ? { status: 'idle' }
          : { status: 'invalid', message: nextValidation.error },
      );
    }
  };

  const handleSubmit = async () => {
    const currentValidation = validateDate(dateInput);
    if (!currentValidation.isValid) {
      setRequestState({
        status: 'invalid',
        message: currentValidation.error,
      });
      return;
    }

    const requestedDate = currentValidation.value.value;
    const requestId = ++latestRequestIdRef.current;

    setRequestState({
      status: 'loading',
      requestedDate,
    });

    const result = await fetchAsteroidsForDate(requestedDate);
    if (requestId !== latestRequestIdRef.current) {
      return;
    }

    const nextStorageWarning =
      'storageWarning' in result.requestState
        ? result.requestState.storageWarning
        : null;
    setStorageWarning(nextStorageWarning);

    const effectiveRecovery =
      result.cachedDataset ?? (nextStorageWarning ? cachedDataset : null);
    setCachedDataset(effectiveRecovery);

    if (
      result.requestState.status === 'error' &&
      !result.requestState.recoveryAvailable &&
      effectiveRecovery !== null
    ) {
      setRequestState({
        ...result.requestState,
        recoveryAvailable: true,
        recoveryDate: effectiveRecovery.requestedDate,
      });
      return;
    }

    if (result.requestState.status === 'empty' && effectiveRecovery !== null) {
      setRequestState(
        buildCachedRequestState(
          effectiveRecovery,
          requestedDate,
          `No asteroid records were found for ${requestedDate}. Showing the most recent cached dataset from ${effectiveRecovery.requestedDate}.`,
          result.requestState.storageWarning,
        ),
      );
      return;
    }

    setRequestState(result.requestState);
  };

  const handleLoadCached = () => {
    if (!cachedDataset) {
      return;
    }
    const targetDate =
      requestState.status === 'error'
        ? requestState.requestedDate
        : cachedDataset.requestedDate;

    setRequestState(
      buildCachedRequestState(
        cachedDataset,
        targetDate,
        null,
        storageWarning,
      ),
    );
  };

  const activeStorageWarning =
    'storageWarning' in requestState
      ? requestState.storageWarning
      : storageWarning;

  return (
    <div className="appShell">
      <header className="appHeader">
        <h1 className="appTitle">NASA NEO Tracker</h1>
        <p className="appSubtitle">
          Monitor Near-Earth Objects passing close to Earth on a selected date using the
          NASA NeoWs feed.
        </p>
      </header>

      <main className="appMain">
        <DateForm
          dateValue={dateInput}
          validationError={validationError}
          isValid={isValid}
          isLoading={isLoading}
          onDateChange={handleDateChange}
          onSubmit={handleSubmit}
        />

        <StatusBanner
          requestState={requestState}
          storageWarning={activeStorageWarning}
          onLoadCached={cachedDataset ? handleLoadCached : undefined}
        />

        {requestState.status === 'success' && (
          <>
            <MetadataBanner
              requestedDate={requestState.requestedDate}
              fetchedAt={requestState.fetchedAt}
              isCached={false}
            />
            <AsteroidList asteroids={requestState.asteroids} />
          </>
        )}

        {requestState.status === 'cached' && (
          <>
            <MetadataBanner
              requestedDate={requestState.requestedDate}
              cachedDate={requestState.cachedDate}
              fetchedAt={requestState.fetchedAt}
              isCached={true}
            />
            <AsteroidList asteroids={requestState.asteroids} />
          </>
        )}

        {requestState.status === 'empty' && (
          <MetadataBanner
            requestedDate={requestState.requestedDate}
            fetchedAt={requestState.fetchedAt}
            isCached={false}
          />
        )}
      </main>
    </div>
  );
}

export default App;
