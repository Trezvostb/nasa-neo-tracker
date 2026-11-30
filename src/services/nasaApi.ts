import type { NasaApiOutcome } from '../types/neo';

export const NASA_NEOWS_ENDPOINT = 'https://api.nasa.gov/neo/rest/v1/feed';
export const NASA_REQUEST_TIMEOUT_MS = 15_000;
export const DEFAULT_NASA_API_KEY = 'DEMO_KEY';

export interface FetchNasaFeedOptions {
  apiKey?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export function resolveNasaApiKey(explicitKey?: string): string {
  const candidate = explicitKey ?? import.meta.env.VITE_NASA_API_KEY;
  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    return candidate.trim();
  }
  return DEFAULT_NASA_API_KEY;
}

export function buildNasaFeedUrl(requestedDate: string, apiKey: string): string {
  const params = new URLSearchParams({
    start_date: requestedDate,
    end_date: requestedDate,
    api_key: apiKey,
  });
  return `${NASA_NEOWS_ENDPOINT}?${params.toString()}`;
}

export async function fetchNasaFeed(
  requestedDate: string,
  options?: FetchNasaFeedOptions,
): Promise<NasaApiOutcome> {
  const apiKey = resolveNasaApiKey(options?.apiKey);
  const timeoutMs = options?.timeoutMs ?? NASA_REQUEST_TIMEOUT_MS;
  const url = buildNasaFeedUrl(requestedDate, apiKey);

  const controller = new AbortController();
  let didTimeout = false;
  const timeoutId = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  let response: Response;
  try {
    response = options?.fetchImpl
      ? await options.fetchImpl(url, { signal: controller.signal })
      : await fetch(url, { signal: controller.signal });
  } catch (error) {
    clearTimeout(timeoutId);
    if (
      didTimeout ||
      (error instanceof DOMException && error.name === 'AbortError') ||
      (error instanceof Error && error.name === 'AbortError')
    ) {
      return {
        ok: false,
        kind: 'timeout',
        message:
          'The request to NASA NeoWs API timed out after 15 seconds. Please try again or load cached data.',
      };
    }

    return {
      ok: false,
      kind: 'network',
      message:
        'Unable to reach NASA NeoWs API. You appear to be offline or the network request failed.',
    };
  } finally {
    clearTimeout(timeoutId);
  }

  if (response.status === 429) {
    return {
      ok: false,
      kind: 'rate-limited',
      status: 429,
      message:
        'NASA NeoWs API rate limit exceeded (HTTP 429). Please wait a moment and try again, or load cached data.',
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      kind: 'http',
      status: response.status,
      message: `NASA NeoWs API returned an error response (HTTP ${response.status}).`,
    };
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return {
      ok: false,
      kind: 'malformed',
      message: 'NASA NeoWs API returned invalid JSON data.',
    };
  }

  return {
    ok: true,
    data,
    fetchedAt: new Date().toISOString(),
  };
}
