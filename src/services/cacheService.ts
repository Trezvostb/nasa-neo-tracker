import type { Asteroid, CacheEnvelope, CachePayload } from '../types/neo';

export const NEO_CACHE_STORAGE_KEY = 'nasa-neo-tracker.cache.v1';
export const CACHE_SCHEMA_VERSION = 1;

export type CacheReadResult =
  | {
      status: 'hit';
      envelope: CacheEnvelope;
    }
  | {
      status: 'empty';
    }
  | {
      status: 'warning';
      message: string;
    };

export type CacheWriteResult =
  | {
      ok: true;
      envelope: CacheEnvelope;
    }
  | {
      ok: false;
      message: string;
    };

export type CacheClearResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      message: string;
    };

function getStorage(customStorage?: Storage): Storage | null {
  if (customStorage) {
    return customStorage;
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidAsteroid(value: unknown): value is Asteroid {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.estimatedDiameterMinMeters === 'number' &&
    Number.isFinite(value.estimatedDiameterMinMeters) &&
    value.estimatedDiameterMinMeters >= 0 &&
    typeof value.estimatedDiameterMaxMeters === 'number' &&
    Number.isFinite(value.estimatedDiameterMaxMeters) &&
    value.estimatedDiameterMaxMeters >= value.estimatedDiameterMinMeters &&
    typeof value.relativeVelocityKmh === 'number' &&
    Number.isFinite(value.relativeVelocityKmh) &&
    value.relativeVelocityKmh >= 0 &&
    typeof value.missDistanceKm === 'number' &&
    Number.isFinite(value.missDistanceKm) &&
    value.missDistanceKm >= 0 &&
    typeof value.isPotentiallyHazardous === 'boolean'
  );
}

function isValidCachePayload(value: unknown): value is CachePayload {
  if (!isPlainRecord(value)) {
    return false;
  }
  if (
    typeof value.requestedDate !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value.requestedDate) ||
    typeof value.fetchedAt !== 'string' ||
    value.fetchedAt.trim().length === 0 ||
    !Array.isArray(value.asteroids)
  ) {
    return false;
  }
  return value.asteroids.every(isValidAsteroid);
}

export function loadCache(customStorage?: Storage): CacheReadResult {
  const storage = getStorage(customStorage);
  if (!storage) {
    return {
      status: 'warning',
      message: 'Local storage is unavailable. Cached data could not be accessed.',
    };
  }

  let raw: string | null;
  try {
    raw = storage.getItem(NEO_CACHE_STORAGE_KEY);
  } catch {
    return {
      status: 'warning',
      message: 'Local storage could not be read.',
    };
  }

  if (raw === null) {
    return { status: 'empty' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      status: 'warning',
      message: 'Cached data is corrupted and could not be parsed.',
    };
  }

  if (!isPlainRecord(parsed)) {
    return {
      status: 'warning',
      message: 'Cached data has an invalid format.',
    };
  }

  if (typeof parsed.schemaVersion !== 'number' || !Number.isFinite(parsed.schemaVersion)) {
    return {
      status: 'warning',
      message: 'Cached data is missing a valid schema version.',
    };
  }

  if (parsed.schemaVersion !== CACHE_SCHEMA_VERSION) {
    return {
      status: 'warning',
      message: `Unsupported cache schema version (${parsed.schemaVersion}).`,
    };
  }

  if (!isValidCachePayload(parsed.latestResponse)) {
    return {
      status: 'warning',
      message: 'Cached latest response payload is malformed.',
    };
  }

  const lastNonEmpty = parsed.lastNonEmptyDataset;
  if (
    lastNonEmpty !== null &&
    (!isValidCachePayload(lastNonEmpty) || lastNonEmpty.asteroids.length === 0)
  ) {
    return {
      status: 'warning',
      message: 'Cached recovery dataset is malformed.',
    };
  }

  return {
    status: 'hit',
    envelope: {
      schemaVersion: CACHE_SCHEMA_VERSION,
      latestResponse: parsed.latestResponse,
      lastNonEmptyDataset: lastNonEmpty,
    },
  };
}

export function saveResponseToCache(
  payload: CachePayload,
  customStorage?: Storage,
): CacheWriteResult {
  const storage = getStorage(customStorage);
  if (!storage) {
    return {
      ok: false,
      message:
        'Local storage is unavailable. Results are displayed, but could not be saved for offline recovery.',
    };
  }

  let existingLastNonEmpty: CachePayload | null = null;
  if (payload.asteroids.length === 0) {
    const existing = loadCache(storage);
    if (existing.status === 'hit') {
      existingLastNonEmpty = existing.envelope.lastNonEmptyDataset;
    }
  }

  const nextEnvelope: CacheEnvelope = {
    schemaVersion: CACHE_SCHEMA_VERSION,
    latestResponse: payload,
    lastNonEmptyDataset:
      payload.asteroids.length > 0 ? payload : existingLastNonEmpty,
  };

  try {
    storage.setItem(NEO_CACHE_STORAGE_KEY, JSON.stringify(nextEnvelope));
    return { ok: true, envelope: nextEnvelope };
  } catch {
    return {
      ok: false,
      message:
        'Unable to persist results to local storage. Results are displayed, but could not be saved.',
    };
  }
}

export function clearCache(customStorage?: Storage): CacheClearResult {
  const storage = getStorage(customStorage);
  if (!storage) {
    return {
      ok: false,
      message: 'Local storage is unavailable.',
    };
  }

  try {
    storage.removeItem(NEO_CACHE_STORAGE_KEY);
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: 'Unable to clear cached data from local storage.',
    };
  }
}
