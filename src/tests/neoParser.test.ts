import { describe, expect, it } from "vitest";
import { NeoParseError, parseNeoResponse } from "../services/neoParser";
import {
  createRawAsteroid,
  createRawResponse,
  REQUESTED_DATE,
} from "./fixtures";

describe("parseNeoResponse", () => {
  it("normalizes NASA fields and uses the approach matching the requested date", () => {
    expect(parseNeoResponse(createRawResponse(), REQUESTED_DATE)).toEqual([
      {
        id: "54321",
        name: "(54321) Test Asteroid",
        estimatedDiameterMinMeters: 12.5,
        estimatedDiameterMaxMeters: 27.5,
        relativeVelocityKmh: 12345.6,
        missDistanceKm: 98765.4,
        isPotentiallyHazardous: true,
      },
    ]);
  });

  it("preserves a false NASA hazard indicator", () => {
    const safeAsteroid = createRawAsteroid();
    safeAsteroid.is_potentially_hazardous_asteroid = false;

    expect(
      parseNeoResponse(
        { near_earth_objects: { [REQUESTED_DATE]: [safeAsteroid] } },
        REQUESTED_DATE,
      )[0].isPotentiallyHazardous,
    ).toBe(false);
  });

  it("returns an empty list when the selected date has no entry or no asteroids", () => {
    expect(
      parseNeoResponse({ near_earth_objects: {} }, REQUESTED_DATE),
    ).toEqual([]);
    expect(
      parseNeoResponse(
        { near_earth_objects: { [REQUESTED_DATE]: [] } },
        REQUESTED_DATE,
      ),
    ).toEqual([]);
  });

  it("rejects malformed top-level data", () => {
    expect(() => parseNeoResponse(null, REQUESTED_DATE)).toThrow(NeoParseError);
    expect(() => parseNeoResponse({}, REQUESTED_DATE)).toThrow(NeoParseError);
    expect(() =>
      parseNeoResponse(
        { near_earth_objects: { [REQUESTED_DATE]: "not-an-array" } },
        REQUESTED_DATE,
      ),
    ).toThrow(NeoParseError);
  });

  it.each([
    { ...createRawAsteroid(), name: "" },
    { ...createRawAsteroid(), is_potentially_hazardous_asteroid: "yes" },
    {
      ...createRawAsteroid(),
      estimated_diameter: { meters: { estimated_diameter_min: 30, estimated_diameter_max: 20 } },
    },
    {
      ...createRawAsteroid(),
      close_approach_data: [
        {
          close_approach_date: "2026-03-03",
          relative_velocity: { kilometers_per_hour: "1" },
          miss_distance: { kilometers: "2" },
        },
      ],
    },
  ])("rejects an asteroid with missing or invalid required fields", (asteroid) => {
    expect(() =>
      parseNeoResponse(
        { near_earth_objects: { [REQUESTED_DATE]: [asteroid] } },
        REQUESTED_DATE,
      ),
    ).toThrow(NeoParseError);
  });

  it("does not return partial results when a later record is malformed", () => {
    const response = {
      near_earth_objects: {
        [REQUESTED_DATE]: [createRawAsteroid(), { id: "incomplete" }],
      },
    };

    expect(() => parseNeoResponse(response, REQUESTED_DATE)).toThrow(NeoParseError);
  });
});
