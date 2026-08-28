import { z } from "genkit";

export const MessageContent = z.object({
  type: z.enum(["text"]),
  data: z.string(),
});

export const Message = z.object({
  role: z.enum(["assistant", "user"]),
  content: z.array(MessageContent),
});

export const TaskType = z.enum([
  "unknown",
  "notification",
  "operation",
  "answer",
]);

export const StreamEvent = z.object({
  task: z.string(),
  executor: z.string(),
  streamContent: MessageContent.optional(),
});

export const KnowledgeChunk = z.object({
  documentId: z.string(),
  title: z.string(),
  chunk: z.string(),
  chunkIndex: z.number(),
  hash: z.string(),
  embedding: z.array(z.number()),
});

export const Executor = z.object({
  name: z.string(),
  description: z.string(),
  promptRequirement: z.string(),
  executor: z
    .function()
    .args(z.any(), z.string(), TaskType)
    .returns(
      z.promise(
        z.object({
          log: z.string(),
          streamContent: MessageContent.optional(),
        }),
      ),
    ),
});

export const GraphInput = z.object({
  topic: z.string().optional(),
  streamingCallback: z.function().args(StreamEvent).optional(),
  session: z.array(Message),
  require: z.array(MessageContent),
  availableExecutors: z.array(Executor),
  backgroundContext: z.array(z.string()).optional(),
});

export const GraphState = z.object({
  readonly: GraphInput,
  requireType: z.string(),
  todoList: z.array(
    z.object({
      id: z.string(),
      description: z.string(),
      priority: z.number().min(0).max(10),
      isDone: z.boolean(),
      executor: z.string(),
      taskType: TaskType,
    }),
  ),
  globalKnowledge: z.array(KnowledgeChunk),
  executorResult: z.array(
    z.object({
      name: z.string(),
      prompt: z.string(),
      result: z.string(),
      taskId: z.string(),
    }),
  ),
  replyMessageContent: z.array(MessageContent),
  next: z
    .object({
      name: z.string(),
      prompt: z.string(),
      taskId: z.string(),
      taskType: TaskType,
    })
    .nullable(),
});

export const GraphOutput = z.object({
  topic: z.string(),
  replyMessageContent: z.array(MessageContent),
  reference: z.array(KnowledgeChunk.omit({ embedding: true, hash: true })),
});
