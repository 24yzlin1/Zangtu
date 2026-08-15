export interface ResponsePayload<T = any> {
  code: number;
  message: string;
  payload: T;
}

export function buildResponseJson<T = any>(
  payload: T,
  {
    code = 200,
    message,
  }: {
    code?: number;
    message?: string;
  } = {},
): ResponsePayload<T> {
  message = message || (code === 200 ? "OK" : "Unset");
  return { code, message, payload };
}

export function buildStreamBody(
  event: "ready" | "streaming" | "done",
  payload?: any,
): string {
  return `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
}
