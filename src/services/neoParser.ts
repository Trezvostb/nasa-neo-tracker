import type { Asteroid } from '../types/neo';

export type ParseNeoResult =
  | {
      ok: true;
      asteroids: Asteroid[];
    }
  | {
      ok: false;
      message: string;
    };

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseNonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseFiniteNonNegativeNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  }
  return null;
}

function normalizeAsteroid(rawItem: unknown, requestedDate: string): Asteroid | null {
  if (!isPlainRecord(rawItem)) {
    return null;
  }

  const id = parseNonEmptyString(rawItem.id);
  const name = parseNonEmptyString(rawItem.name);
  if (!id || !name) {
    return null;
  }

  if (typeof rawItem.is_potentially_hazardous_asteroid !== 'boolean') {
    return null;
  }

  if (!isPlainRecord(rawItem.estimated_diameter)) {
    return null;
  }
  const meters = rawItem.estimated_diameter.meters;
  if (!isPlainRecord(meters)) {
    return null;
  }

  const diameterMin = parseFiniteNonNegativeNumber(meters.estimated_diameter_min);
  const diameterMax = parseFiniteNonNegativeNumber(meters.estimated_diameter_max);
  if (diameterMin === null || diameterMax === null || diameterMax < diameterMin) {
    return null;
  }

  if (!Array.isArray(rawItem.close_approach_data)) {
    return null;
  }

  const matchingApproach = rawItem.close_approach_data.find(
    (entry): entry is Record<string, unknown> =>
      isPlainRecord(entry) && entry.close_approach_date === requestedDate,
  );
  if (!matchingApproach) {
    return null;
  }

  if (
    !isPlainRecord(matchingApproach.relative_velocity) ||
    !isPlainRecord(matchingApproach.miss_distance)
  ) {
    return null;
  }

  const relativeVelocityKmh = parseFiniteNonNegativeNumber(
    matchingApproach.relative_velocity.kilometers_per_hour,
  );
  const missDistanceKm = parseFiniteNonNegativeNumber(
    matchingApproach.miss_distance.kilometers,
  );

  if (relativeVelocityKmh === null || missDistanceKm === null) {
    return null;
  }

  return {
    id,
    name,
    estimatedDiameterMinMeters: diameterMin,
    estimatedDiameterMaxMeters: diameterMax,
    relativeVelocityKmh,
    missDistanceKm,
    isPotentiallyHazardous: rawItem.is_potentially_hazardous_asteroid,
  };
}

export function parseNeoFeedResponse(raw: unknown, requestedDate: string): ParseNeoResult {
  if (!isPlainRecord(raw) || !isPlainRecord(raw.near_earth_objects)) {
    return {
      ok: false,
      message: 'NASA NeoWs API returned an unexpected response structure.',
    };
  }

  const dateEntries = raw.near_earth_objects[requestedDate];
  if (dateEntries === undefined) {
    return {
      ok: true,
      asteroids: [],
    };
  }

  if (!Array.isArray(dateEntries)) {
    return {
      ok: false,
      message: 'NASA NeoWs API returned invalid asteroid list data for the selected date.',
    };
  }

  if (dateEntries.length === 0) {
    return {
      ok: true,
      asteroids: [],
    };
  }

  const asteroids: Asteroid[] = [];
  for (const item of dateEntries) {
    const normalized = normalizeAsteroid(item, requestedDate);
    if (!normalized) {
      return {
        ok: false,
        message: 'NASA NeoWs API returned an asteroid record missing required measurements.',
      };
    }
    asteroids.push(normalized);
  }

  return {
    ok: true,
    asteroids,
  };
}
