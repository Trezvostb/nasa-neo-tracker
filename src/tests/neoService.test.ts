import { describe, expect, it } from "vitest";
import { loadCache, saveCache } from "../services/cacheService";
import { fetchNeoData } from "../services/neoService";
import { createPayload, createRawResponse, REQUESTED_DATE } from "./fixtures";
import { MemoryStorage } from "./memoryStorage";

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200 });
}

describe("fetchNeoData", () => {
  it("offers the last successful dataset after a network failure", async () => {
    const storage = new MemoryStorage();
    const cached = createPayload("2026-03-02");
    saveCache(cached, storage);
    const fetchImpl: typeof fetch = async () => {
      throw new TypeError("offline");
    };

    const result = await fetchNeoData(REQUESTED_DATE, { storage, fetchImpl });

    expect(result.kind).toBe("error");
    if (result.kind === "error") {
      expect(result.error.code).toBe("network");
      expect(result.cachedDataset).toEqual(cached);
    }
  });

  it("automatically supplies the last non-empty dataset for an empty response", async () => {
    const storage = new MemoryStorage();
    const cached = createPayload("2026-03-02");
    saveCache(cached, storage);
    const fetchImpl: typeof fetch = async () =>
      jsonResponse({ near_earth_objects: { [REQUESTED_DATE]: [] } });

    const result = await fetchNeoData(REQUESTED_DATE, { storage, fetchImpl });

    expect(result).toMatchObject({
      kind: "empty",
      requestedDate: REQUESTED_DATE,
      fallback: cached,
      persistenceWarning: null,
      cacheWarning: null,
    });
  });

  it("does not overwrite cached data after malformed JSON", async () => {
    const storage = new MemoryStorage();
    const cached = createPayload("2026-03-02");
    saveCache(cached, storage);
    const fetchImpl: typeof fetch = async () =>
      new Response("{malformed", { status: 200 });

    const result = await fetchNeoData(REQUESTED_DATE, { storage, fetchImpl });

    expect(result.kind).toBe("error");
    if (result.kind === "error") {
      expect(result.error.code).toBe("malformed");
    }
    expect(loadCache(storage).envelope?.lastNonEmptyDataset).toEqual(cached);
  });

  it("reports fresh data even when browser storage cannot save it", async () => {
    const fetchImpl: typeof fetch = async () =>
      jsonResponse(createRawResponse());
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota exceeded");
      },
      removeItem: () => {},
    };

    const result = await fetchNeoData(REQUESTED_DATE, { storage, fetchImpl });

    expect(result.kind).toBe("success");
    if (result.kind === "success") {
      expect(result.payload.asteroids).toHaveLength(1);
      expect(result.persistenceWarning).toContain("could not be saved");
    }
  });
});
