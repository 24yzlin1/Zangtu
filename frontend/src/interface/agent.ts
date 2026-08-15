import {
  fetchJson,
  fetchStream,
  type FetchPayload,
  type ResponsePayload,
} from "./utility";

export interface KnowledgeChunk {
  documentId: string;
  title: string;
  chunk: string;
  chunkIndex: number;
}

export interface StreamChunk {
  task: string;
  executor: string;
  streamContent?: MessageContent;
}

export interface MessageContent {
  type: "text";
  data: string;
}

export interface Message {
  role: "assistant" | "user";
  content: MessageContent[];
  reference?: KnowledgeChunk[];
}

export async function createChat(token?: string): Promise<
  FetchPayload<
    ResponsePayload<{
      id: string;
      topic: string;
      userId: string;
      metadata: {
        createdAt: string;
        lastUpdateAt: string;
      };
      session: any[];
    }>
  >
> {
  return fetchJson("/create", {
    method: "GET",
    exteaHeaders: { Authorization: "Bearer " + token },
  });
}

export async function deleteChat(
  sessionId: string,
  token?: string,
): Promise<
  FetchPayload<
    ResponsePayload<{
      isDeleted: string;
    }>
  >
> {
  return fetchJson("/sessions?sessionId=" + sessionId, {
    method: "DELETE",
    exteaHeaders: { Authorization: "Bearer " + token },
  });
}

export async function fetchSessions(token?: string): Promise<
  FetchPayload<
    ResponsePayload<
      {
        id: string;
        topic: string;
        userId: string;
        metadata: {
          createdAt: string;
          lastUpdateAt: string;
        };
        session: any[];
      }[]
    >
  >
> {
  return fetchJson("/sessions", {
    method: "GET",
    exteaHeaders: { Authorization: "Bearer " + token },
  });
}

export async function fetchChat(
  sessionId: string,
  require: MessageContent[],
  updateCallback?: (chunk: StreamChunk) => void,
  token?: string,
): Promise<
  FetchPayload<{
    topic: string;
    replyMessageContent: MessageContent[];
    reference: KnowledgeChunk[];
  }>
> {
  const { isSucceed, error, payload } = await fetchStream("/chat", {
    updateCallback: (x) => {
      if (x.event === "streaming") {
        updateCallback?.(JSON.parse(x.data));
      }
    },
    body: {
      sessionId,
      require,
      stream: true,
    },
    exteaHeaders: { Authorization: "Bearer " + token },
  });

  if (!isSucceed) {
    return { isSucceed: false, error };
  } else {
    return {
      isSucceed: true,
      payload: JSON.parse(payload?.at(-1)?.data),
    };
  }
}

export async function fetchChatTemporary(
  session: Message[],
  require: MessageContent[],
  updateCallback?: (chunk: StreamChunk) => void,
  token?: string,
): Promise<
  FetchPayload<{
    replyMessageContent: MessageContent[];
    reference: KnowledgeChunk[];
  }>
> {
  const { isSucceed, error, payload } = await fetchStream("/chat/temporary", {
    updateCallback: (x) => {
      if (x.event === "streaming") {
        updateCallback?.(JSON.parse(x.data));
      }
    },
    body: {
      session,
      require,
      stream: true,
    },
    exteaHeaders: { Authorization: "Bearer " + token },
  });

  if (!isSucceed) {
    return { isSucceed: false, error };
  } else {
    return {
      isSucceed: true,
      payload: JSON.parse(payload?.at(-1)?.data),
    };
  }
}
