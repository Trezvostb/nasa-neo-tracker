import type { Asteroid, CachePayload } from "../types/neo";

export const REQUESTED_DATE = "2026-03-04";
export const FETCHED_AT = "2026-03-04T12:30:00.000Z";

export function createRawAsteroid(id = "54321") {
  return {
    id,
    name: "(54321) Test Asteroid",
    estimated_diameter: {
      meters: {
        estimated_diameter_min: 12.5,
        estimated_diameter_max: 27.5,
      },
    },
    close_approach_data: [
      {
        close_approach_date: "2026-03-03",
        relative_velocity: { kilometers_per_hour: "1" },
        miss_distance: { kilometers: "2" },
      },
      {
        close_approach_date: REQUESTED_DATE,
        relative_velocity: { kilometers_per_hour: "12345.6" },
        miss_distance: { kilometers: "98765.4" },
      },
    ],
    is_potentially_hazardous_asteroid: true,
  };
}

export function createRawResponse(date = REQUESTED_DATE) {
  return { near_earth_objects: { [date]: [createRawAsteroid()] } };
}

export function createAsteroid(overrides: Partial<Asteroid> = {}): Asteroid {
  return {
    id: "54321",
    name: "(54321) Test Asteroid",
    estimatedDiameterMinMeters: 12.5,
    estimatedDiameterMaxMeters: 27.5,
    relativeVelocityKmh: 12345.6,
    missDistanceKm: 98765.4,
    isPotentiallyHazardous: true,
    ...overrides,
  };
}

export function createPayload(
  requestedDate = REQUESTED_DATE,
  asteroids: Asteroid[] = [createAsteroid()],
): CachePayload {
  return { requestedDate, fetchedAt: FETCHED_AT, asteroids };
}
