export interface RawEstimatedDiameterMeters {
  estimated_diameter_min?: unknown;
  estimated_diameter_max?: unknown;
}

export interface RawCloseApproachData {
  close_approach_date?: unknown;
  relative_velocity?: {
    kilometers_per_hour?: unknown;
  };
  miss_distance?: {
    kilometers?: unknown;
  };
}

export interface RawNeoObject {
  id?: unknown;
  name?: unknown;
  is_potentially_hazardous_asteroid?: unknown;
  estimated_diameter?: {
    meters?: RawEstimatedDiameterMeters;
  };
  close_approach_data?: unknown;
}

export interface RawNasaFeedResponse {
  element_count?: unknown;
  near_earth_objects?: Record<string, unknown>;
}

export interface Asteroid {
  id: string;
  name: string;
  estimatedDiameterMinMeters: number;
  estimatedDiameterMaxMeters: number;
  relativeVelocityKmh: number;
  missDistanceKm: number;
  isPotentiallyHazardous: boolean;
}

export interface RequestedDate {
  value: string;
}

export type DateValidationResult =
  | {
      isValid: true;
      value: RequestedDate;
      error: null;
    }
  | {
      isValid: false;
      value: string;
      error: string;
    };

export interface CachePayload {
  requestedDate: string;
  fetchedAt: string;
  asteroids: Asteroid[];
}

export interface CacheEnvelope {
  schemaVersion: number;
  latestResponse: CachePayload;
  lastNonEmptyDataset: CachePayload | null;
}

export type NasaApiErrorKind =
  | 'network'
  | 'timeout'
  | 'rate-limited'
  | 'http'
  | 'malformed';

export type NasaApiOutcome =
  | {
      ok: true;
      data: unknown;
      fetchedAt: string;
    }
  | {
      ok: false;
      kind: NasaApiErrorKind;
      status?: number;
      message: string;
    };

export type RequestState =
  | {
      status: 'idle';
    }
  | {
      status: 'invalid';
      message: string;
    }
  | {
      status: 'loading';
      requestedDate: string;
    }
  | {
      status: 'success';
      requestedDate: string;
      fetchedAt: string;
      asteroids: Asteroid[];
      storageWarning: string | null;
    }
  | {
      status: 'empty';
      requestedDate: string;
      fetchedAt: string;
      message: string;
      storageWarning: string | null;
    }
  | {
      status: 'cached';
      requestedDate: string;
      cachedDate: string;
      fetchedAt: string;
      asteroids: Asteroid[];
      notice: string | null;
      storageWarning: string | null;
    }
  | {
      status: 'error';
      requestedDate: string;
      kind: NasaApiErrorKind;
      message: string;
      recoveryAvailable: boolean;
      recoveryDate: string | null;
      storageWarning: string | null;
    };
