const BASE_URL = "http://localhost:3000" as const;

export interface ResponsePayload<T> {
  code: number;
  message: string;
  payload: T;
}

export type FetchPayload<T> = {
  isSucceed: boolean;
  error?: string;
  payload?: T;
};

export type StreamChunk = {
  event: string;
  data: any;
};

export async function fetchStream(
  api: string,
  {
    updateCallback,
    body,
    exteaHeaders,
  }: {
    updateCallback?: (chunk: StreamChunk) => void;
    body?: any;
    exteaHeaders?: Record<string, string>;
  } = {},
): Promise<FetchPayload<StreamChunk[]>> {
  const response = await fetch(BASE_URL + api, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...exteaHeaders,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    return { isSucceed: false, error: response.statusText };
  }

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  const chunkStore = [];
  let buffer = "";

  while (true) {
    const { done, value } = (await reader?.read())!;
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const x of events) {
      if (!x.trim()) {
        continue;
      }

      const chunkRaw = x.split("\n");
      if (
        chunkRaw.length === 2 &&
        chunkRaw[0].startsWith("event: ") &&
        chunkRaw[1].startsWith("data: ")
      ) {
        const chunk = {
          event: chunkRaw[0].slice(7),
          data: chunkRaw[1].slice(5),
        };
        chunkStore.push(chunk);
        updateCallback?.(chunk);
      }
    }
  }

  return { isSucceed: true, payload: chunkStore };
}

export async function fetchJson(
  api: string,
  {
    method = "GET",
    query,
    body,
    exteaHeaders,
  }: {
    method?: string;
    query?: Record<string, string>;
    body?: any;
    exteaHeaders?: Record<string, string>;
  } = {},
): Promise<FetchPayload<ResponsePayload<any>>> {
  const url = new URL(api, BASE_URL);
  Object.entries(query || {}).forEach(([k, v]) => url.searchParams.set(k, v));

  try {
    const response = await fetch(url.href, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...exteaHeaders,
      },
      body: JSON.stringify(body),
    }).then((x) => x.json());

    return {
      isSucceed: true,
      payload: response,
    };
  } catch (error) {
    return {
      isSucceed: false,
      error: (error as Error).message,
    };
  }
}
