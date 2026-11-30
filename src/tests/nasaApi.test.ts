import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchNeoResponse } from "../services/nasaApi";
import { createRawResponse, FETCHED_AT, REQUESTED_DATE } from "./fixtures";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status });
}

describe("fetchNeoResponse", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("requests one date with a configured API key and normalizes success", async () => {
    let requestedUrl: URL | undefined;
    const fetchImpl: typeof fetch = async (input) => {
      requestedUrl = new URL(String(input));
      return jsonResponse(200, createRawResponse());
    };

    const payload = await fetchNeoResponse(REQUESTED_DATE, {
      apiKey: "test-key",
      fetchImpl,
      now: () => new Date(FETCHED_AT),
    });

    expect(requestedUrl?.origin).toBe("https://api.nasa.gov");
    expect(requestedUrl?.pathname).toBe("/neo/rest/v1/feed");
    expect(requestedUrl?.searchParams.get("start_date")).toBe(REQUESTED_DATE);
    expect(requestedUrl?.searchParams.get("end_date")).toBe(REQUESTED_DATE);
    expect(requestedUrl?.searchParams.get("api_key")).toBe("test-key");
    expect(payload).toMatchObject({
      requestedDate: REQUESTED_DATE,
      fetchedAt: FETCHED_AT,
      asteroids: [{ id: "54321", relativeVelocityKmh: 12345.6 }],
    });
  });

  it("falls back to DEMO_KEY when no configured key is supplied", async () => {
    let requestedUrl: URL | undefined;
    const fetchImpl: typeof fetch = async (input) => {
      requestedUrl = new URL(String(input));
      return jsonResponse(200, createRawResponse());
    };

    await fetchNeoResponse(REQUESTED_DATE, { fetchImpl });

    expect(requestedUrl?.searchParams.get("api_key")).toBe("DEMO_KEY");
  });

  it("uses VITE_NASA_API_KEY when it is configured", async () => {
    vi.stubEnv("VITE_NASA_API_KEY", "vite-configured-key");
    let requestedUrl: URL | undefined;
    const fetchImpl: typeof fetch = async (input) => {
      requestedUrl = new URL(String(input));
      return jsonResponse(200, createRawResponse());
    };

    await fetchNeoResponse(REQUESTED_DATE, { fetchImpl });

    expect(requestedUrl?.searchParams.get("api_key")).toBe("vite-configured-key");
  });

  it("maps invalid JSON and malformed response shapes to malformed errors", async () => {
    const invalidJsonFetch: typeof fetch = async () =>
      new Response("{invalid json", { status: 200 });
    const invalidShapeFetch: typeof fetch = async () =>
      jsonResponse(200, { unexpected: true });

    await expect(
      fetchNeoResponse(REQUESTED_DATE, { fetchImpl: invalidJsonFetch }),
    ).rejects.toMatchObject({ code: "malformed" });
    await expect(
      fetchNeoResponse(REQUESTED_DATE, { fetchImpl: invalidShapeFetch }),
    ).rejects.toMatchObject({ code: "malformed" });
  });

  it("maps network failures to a friendly network error", async () => {
    const fetchImpl: typeof fetch = async () => {
      throw new TypeError("private transport detail");
    };

    await expect(
      fetchNeoResponse(REQUESTED_DATE, { fetchImpl }),
    ).rejects.toMatchObject({
      code: "network",
      message: expect.stringContaining("Check your connection"),
    });
  });

  it("maps HTTP failures and NASA rate limiting distinctly", async () => {
    const httpFailure: typeof fetch = async () => jsonResponse(503, {});
    const rateLimited: typeof fetch = async () => jsonResponse(429, {});

    await expect(
      fetchNeoResponse(REQUESTED_DATE, { fetchImpl: httpFailure }),
    ).rejects.toMatchObject({ code: "http", status: 503 });
    await expect(
      fetchNeoResponse(REQUESTED_DATE, { fetchImpl: rateLimited }),
    ).rejects.toMatchObject({ code: "rate-limited", status: 429 });
  });

  it("reports timeout separately from a network failure", async () => {
    vi.useFakeTimers();
    const fetchImpl: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      });

    const request = fetchNeoResponse(REQUESTED_DATE, {
      fetchImpl,
      timeoutMs: 100,
    });
    const assertion = expect(request).rejects.toMatchObject({ code: "timeout" });
    await vi.advanceTimersByTimeAsync(100);
    await assertion;
  });

  it("rejects an invalid date before making a request", async () => {
    const fetchImpl = vi.fn<typeof fetch>();

    await expect(
      fetchNeoResponse("2026-02-31", { fetchImpl }),
    ).rejects.toMatchObject({ code: "invalid-date" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
