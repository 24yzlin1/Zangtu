import { Router } from "express";
import { randomUUID } from "crypto";
import { appGraphRunner } from "@/lib/agent/index.js";
import { buildResponseJson, buildStreamBody } from "./utility.js";
import { authenticate } from "./authorize.js";
import { sessionDb, type Session } from "@/database.js";

async function createSession(userId: string, topic?: string): Promise<Session> {
  const newSession = {
    id: randomUUID(),
    topic: topic || "Unknown",
    userId,
    metadata: {
      createdAt: new Date().toISOString(),
      lastUpdateAt: new Date().toISOString(),
    },
    session: [],
  };

  sessionDb.insert(newSession);
  return newSession;
}

async function updateTopic(sessionId: string, topic: string): Promise<void> {
  const session = sessionDb.findById(sessionId);
  if (session) {
    sessionDb.update(sessionId, {
      topic,
    });
  }
}

async function updateMessage(sessionId: string, message: any): Promise<void> {
  const session = sessionDb.findById(sessionId);
  if (session) {
    sessionDb.update(sessionId, {
      session: [...session.session, message],
    });
  }
}

async function handleChat(
  session: any,
  require: any,
  onChunkCallback?: (chunk: any) => void,
): Promise<any> {
  const graphResult = appGraphRunner.stream({
    session,
    require,
    extraExecutors: [],
  });

  for await (const chunk of graphResult.stream) {
    onChunkCallback?.(chunk);
  }

  return await graphResult.output;
}

export const agentRouter = Router();

agentRouter.get("/create", authenticate, async (req, res) => {
  const userId = req.userByToken!.id;
  const topic = req.body?.topic;

  res.json(buildResponseJson(await createSession(userId, topic)));
});

agentRouter.delete("/sessions", authenticate, async (req, res) => {
  const sessionId = req.query.sessionId || "";

  const session = sessionDb.findById(sessionId as string)?.session;
  if (!session) {
    return res.json(
      buildResponseJson({}, { code: 404, message: "Session Not Found" }),
    );
  }

  res.json(
    buildResponseJson({ isDeleted: sessionDb.delete(sessionId as string) }),
  );
});

agentRouter.get("/sessions", authenticate, async (req, res) => {
  const userId = req.userByToken!.id;
  res.json(
    buildResponseJson(sessionDb.findAll().filter((x) => x.userId === userId)),
  );
});

agentRouter.post("/chat", authenticate, async (req, res) => {
  const { sessionId, require, stream } = req.body;

  const session = sessionDb.findById(sessionId)?.session;
  if (!session) {
    return res.json(
      buildResponseJson({}, { code: 404, message: "Session Not Found" }),
    );
  }

  if (stream) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    res.write(buildStreamBody("ready"));
  }

  const graphResult = handleChat(
    session,
    require,
    stream
      ? (chunk) => {
          res.write(buildStreamBody("streaming", chunk));
        }
      : undefined,
  );

  try {
    if (stream) {
      res.write(buildStreamBody("done", await graphResult));
      res.end();
    } else {
      res.json(buildResponseJson(await graphResult));
    }

    await updateTopic(sessionId, (await graphResult).topic);
    await updateMessage(sessionId, { role: "user", content: require });
    await updateMessage(sessionId, {
      role: "assistant",
      content: (await graphResult).replyMessageContent,
      reference: (await graphResult).reference,
    });
  } catch (error) {
    if (stream) {
      res.write(
        buildStreamBody("done", {
          topic: "",
          replyMessageContent: [
            {
              type: "text",
              data: (error as Error).message,
            },
          ],
          reference: [],
        }),
      );
      res.end();
    } else {
      res.json(
        buildResponseJson({
          topic: "",
          replyMessageContent: [
            {
              type: "text",
              data: (error as Error).message,
            },
          ],
          reference: [],
        }),
      );
    }

    await updateMessage(sessionId, { role: "user", content: require });
    await updateMessage(sessionId, {
      role: "assistant",
      content: [
        {
          type: "text",
          data: (error as Error).message,
        },
      ],
      reference: [],
    });
  }
});

agentRouter.post("/chat/temporary", async (req, res) => {
  const { session, require, stream } = req.body;

  if (!session) {
    return res.json(
      buildResponseJson({}, { code: 404, message: "Session Not Found" }),
    );
  }

  if (stream) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    res.write(buildStreamBody("ready"));
  }

  const graphResult = handleChat(
    session,
    require,
    stream
      ? (chunk) => {
          res.write(buildStreamBody("streaming", chunk));
        }
      : undefined,
  );

  if (stream) {
    res.write(buildStreamBody("done", await graphResult));
    res.end();
  } else {
    res.json(buildResponseJson(await graphResult));
  }
});
