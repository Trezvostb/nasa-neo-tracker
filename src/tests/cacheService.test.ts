import { describe, expect, it } from "vitest";
import {
  CACHE_STORAGE_KEY,
  clearCache,
  loadCache,
  saveCache,
  type StorageLike,
} from "../services/cacheService";
import { createPayload } from "./fixtures";
import { MemoryStorage } from "./memoryStorage";

describe("cacheService", () => {
  it("saves and reloads a schema-versioned response", () => {
    const storage = new MemoryStorage();
    const payload = createPayload();

    const saved = saveCache(payload, storage);
    const loaded = loadCache(storage);

    expect(saved.ok).toBe(true);
    expect(loaded.ok).toBe(true);
    expect(loaded.envelope).toEqual({
      schemaVersion: 1,
      latestResponse: payload,
      lastNonEmptyDataset: payload,
    });
    expect(JSON.parse(storage.getItem(CACHE_STORAGE_KEY) ?? "null")).toMatchObject({
      schemaVersion: 1,
    });
  });

  it("updates the latest empty response while retaining the last non-empty dataset", () => {
    const storage = new MemoryStorage();
    const previous = createPayload();
    const empty = createPayload("2026-03-05", []);

    saveCache(previous, storage);
    const saved = saveCache(empty, storage);

    expect(saved.envelope?.latestResponse).toEqual(empty);
    expect(saved.envelope?.lastNonEmptyDataset).toEqual(previous);
    expect(loadCache(storage).envelope?.lastNonEmptyDataset).toEqual(previous);
  });

  it("reports corrupted JSON and unsupported schemas without throwing", () => {
    const storage = new MemoryStorage();
    storage.setItem(CACHE_STORAGE_KEY, "{not-json");

    expect(() => loadCache(storage)).not.toThrow();
    expect(loadCache(storage)).toMatchObject({ ok: false, envelope: null });

    storage.setItem(CACHE_STORAGE_KEY, JSON.stringify({ schemaVersion: 99 }));
    expect(loadCache(storage)).toMatchObject({ ok: false, envelope: null });
    expect(saveCache(createPayload(), storage).ok).toBe(false);
    expect(storage.getItem(CACHE_STORAGE_KEY)).toBe(
      JSON.stringify({ schemaVersion: 99 }),
    );
  });

  it("reports unavailable storage and failed writes safely", () => {
    const inaccessibleStorage: StorageLike = {
      getItem() {
        throw new Error("storage blocked");
      },
      setItem() {
        throw new Error("storage blocked");
      },
      removeItem() {
        throw new Error("storage blocked");
      },
    };
    const writeOnlyFailure: StorageLike = {
      getItem() {
        return null;
      },
      setItem() {
        throw new Error("quota exceeded");
      },
      removeItem() {},
    };

    expect(loadCache(inaccessibleStorage)).toMatchObject({
      ok: false,
      envelope: null,
    });
    expect(saveCache(createPayload(), inaccessibleStorage).ok).toBe(false);
    expect(saveCache(createPayload(), writeOnlyFailure)).toMatchObject({
      ok: false,
      envelope: null,
    });
  });

  it("clears saved data and reports removal failures", () => {
    const storage = new MemoryStorage();
    saveCache(createPayload(), storage);

    expect(clearCache(storage).ok).toBe(true);
    expect(loadCache(storage).envelope).toBeNull();
    expect(
      clearCache({
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {
          throw new Error("storage blocked");
        },
      }).ok,
    ).toBe(false);
  });
});
