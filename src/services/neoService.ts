import type { CachePayload, RequestState } from '../types/neo';
import { loadCache, saveResponseToCache } from './cacheService';
import { validateDate } from './dateValidator';
import { fetchNasaFeed, type FetchNasaFeedOptions } from './nasaApi';
import { parseNeoFeedResponse } from './neoParser';

export interface NeoServiceOptions extends FetchNasaFeedOptions {
  storage?: Storage;
}

export interface InitialNeoState {
  requestState: RequestState;
  cachedDataset: CachePayload | null;
  storageWarning: string | null;
}

function readRecoveryDataset(storage?: Storage): {
  dataset: CachePayload | null;
  warning: string | null;
} {
  const cacheResult = loadCache(storage);
  if (cacheResult.status === 'hit') {
    return {
      dataset: cacheResult.envelope.lastNonEmptyDataset,
      warning: null,
    };
  }
  if (cacheResult.status === 'warning') {
    return {
      dataset: null,
      warning: cacheResult.message,
    };
  }
  return {
    dataset: null,
    warning: null,
  };
}

export function getInitialNeoState(storage?: Storage): InitialNeoState {
  const cacheResult = loadCache(storage);

  if (cacheResult.status === 'empty') {
    return {
      requestState: { status: 'idle' },
      cachedDataset: null,
      storageWarning: null,
    };
  }

  if (cacheResult.status === 'warning') {
    return {
      requestState: { status: 'idle' },
      cachedDataset: null,
      storageWarning: cacheResult.message,
    };
  }

  const { latestResponse, lastNonEmptyDataset } = cacheResult.envelope;

  if (lastNonEmptyDataset) {
    const isEmptyLatest = latestResponse.asteroids.length === 0;
    return {
      cachedDataset: lastNonEmptyDataset,
      storageWarning: null,
      requestState: {
        status: 'cached',
        requestedDate: latestResponse.requestedDate,
        cachedDate: lastNonEmptyDataset.requestedDate,
        fetchedAt: lastNonEmptyDataset.fetchedAt,
        asteroids: lastNonEmptyDataset.asteroids,
        notice: isEmptyLatest
          ? `No asteroid records were found for ${latestResponse.requestedDate}. Showing the most recent cached dataset from ${lastNonEmptyDataset.requestedDate}.`
          : null,
        storageWarning: null,
      },
    };
  }

  return {
    cachedDataset: null,
    storageWarning: null,
    requestState: {
      status: 'empty',
      requestedDate: latestResponse.requestedDate,
      fetchedAt: latestResponse.fetchedAt,
      message: `No Near-Earth Objects were found for ${latestResponse.requestedDate}.`,
      storageWarning: null,
    },
  };
}

export function buildCachedRequestState(
  dataset: CachePayload,
  requestedDate: string,
  notice: string | null = null,
  storageWarning: string | null = null,
): RequestState {
  return {
    status: 'cached',
    requestedDate,
    cachedDate: dataset.requestedDate,
    fetchedAt: dataset.fetchedAt,
    asteroids: dataset.asteroids,
    notice,
    storageWarning,
  };
}

export async function fetchAsteroidsForDate(
  rawDate: string,
  options?: NeoServiceOptions,
): Promise<{
  requestState: RequestState;
  cachedDataset: CachePayload | null;
}> {
  const validation = validateDate(rawDate);
  const existingRecovery = readRecoveryDataset(options?.storage);

  if (!validation.isValid) {
    return {
      requestState: {
        status: 'invalid',
        message: validation.error,
      },
      cachedDataset: existingRecovery.dataset,
    };
  }

  const requestedDate = validation.value.value;
  const apiOutcome = await fetchNasaFeed(requestedDate, options);

  if (!apiOutcome.ok) {
    return {
      requestState: {
        status: 'error',
        requestedDate,
        kind: apiOutcome.kind,
        message: apiOutcome.message,
        recoveryAvailable: existingRecovery.dataset !== null,
        recoveryDate: existingRecovery.dataset?.requestedDate ?? null,
        storageWarning: existingRecovery.warning,
      },
      cachedDataset: existingRecovery.dataset,
    };
  }

  const parsed = parseNeoFeedResponse(apiOutcome.data, requestedDate);
  if (!parsed.ok) {
    return {
      requestState: {
        status: 'error',
        requestedDate,
        kind: 'malformed',
        message: parsed.message,
        recoveryAvailable: existingRecovery.dataset !== null,
        recoveryDate: existingRecovery.dataset?.requestedDate ?? null,
        storageWarning: existingRecovery.warning,
      },
      cachedDataset: existingRecovery.dataset,
    };
  }

  const payload: CachePayload = {
    requestedDate,
    fetchedAt: apiOutcome.fetchedAt,
    asteroids: parsed.asteroids,
  };

  const writeResult = saveResponseToCache(payload, options?.storage);
  const storageWarning = writeResult.ok ? null : writeResult.message;

  const recoveryDataset =
    payload.asteroids.length > 0
      ? payload
      : writeResult.ok
        ? writeResult.envelope.lastNonEmptyDataset
        : existingRecovery.dataset;

  if (payload.asteroids.length > 0) {
    return {
      requestState: {
        status: 'success',
        requestedDate,
        fetchedAt: payload.fetchedAt,
        asteroids: payload.asteroids,
        storageWarning,
      },
      cachedDataset: recoveryDataset,
    };
  }

  if (recoveryDataset) {
    return {
      requestState: buildCachedRequestState(
        recoveryDataset,
        requestedDate,
        `No asteroid records were found for ${requestedDate}. Showing the most recent cached dataset from ${recoveryDataset.requestedDate}.`,
        storageWarning,
      ),
      cachedDataset: recoveryDataset,
    };
  }

  return {
    requestState: {
      status: 'empty',
      requestedDate,
      fetchedAt: payload.fetchedAt,
      message: `No Near-Earth Objects were found for ${requestedDate}.`,
      storageWarning,
    },
    cachedDataset: null,
  };
}
