import { genkit, z } from "genkit/beta";
import { defineFlow, runFlow } from "@genkit-ai/flow";
import { defineGraph } from "genkitx-graph";
import { openAICompatible } from "@genkit-ai/compat-oai";
import { configDotenv } from "dotenv";
import { readFileSync } from "fs";
import {
  Executor,
  GraphInput,
  GraphOutput,
  GraphState,
  KnowledgeChunk,
  Message,
  MessageContent,
  TaskType,
} from "./schema.js";

configDotenv();

const genkitAi = genkit({
  plugins: [
    openAICompatible({
      name: "oaic",
      apiKey: process.env.KEY,
      baseURL: process.env.URL,
    }),
  ],
  model: "oaic/" + process.env.MOD,
});

const promptRequirementExtractor = genkitAi.definePrompt({
  name: "RequirementExtractor",
  input: {
    schema: z.object({
      session: z.array(Message),
      require: z.array(MessageContent),
      availableExecutorss: z.array(z.string()),
      backgroundContext: z.array(z.string()).optional(),
    }),
  },
  output: {
    schema: z.object({
      type: z.enum(["chat", "knowledge", "unclear"]),
      todoList: z.array(
        z.object({
          description: z.string(),
          priority: z.number().min(0).max(10),
          executor: z.string(),
          taskType: TaskType,
        }),
      ),
    }),
  },
  system: `
You are a dynamic task planner. Given the user's latest message, break it down into a sequence of atomic tasks that are necessary and sufficient to fulfill the user's request.
- You may generate any number of tasks of each type as long as the overall plan makes sense.
- Do NOT generate search or notification tasks for insults; just reply directly.

You are also provided with a context object that contains useful background information (e.g., current date, time, user preferences). Use this context to make task descriptions more precise when relevant. For instance, if the user asks "what's the weather?", and context contains currentDate, include the date in the search description.

**CRITICAL RULES about ORDERING**:
- The output list MUST be strictly ordered by **execution order** (i.e., the chronological sequence in which tasks should be performed). The first task in the list is the one that must happen first, the second task next, and so on.
- The \`priority\` field should also reflect this order (higher priority = earlier execution), but the list's position itself is the primary indicator of execution sequence.
- Whenever you include a search task (executor = "DatabaseSearcher") in the plan, you MUST immediately precede it with a notification task (executor = "ReplyTyper") that informs the user that a search is about to happen (e.g., "Searching for information, please wait...").
- The priority of this notification must be HIGHER than the following search task, so that the notification executes first. For example, set notification priority to 9 and search priority to 7. This ordering must be reflected both in the list order and in the priority values.
- If the user asks multiple independent questions that each require a separate search, you may generate multiple pairs, each with the same ordering and priority rule. Each pair must appear in the list in the order the searches should be executed.
- The final answer (executor = "ReplyTyper") can be placed after all searches are done, or interleaved as appropriate, but typically it comes at the end, and its priority should be lower than all preceding actionable tasks.

Other rules:
- Use \`notification\` only when you need to inform the user about an ongoing process before delivering the final answer.
- Use \`answer\` for the final response to the user, or for handling unclear/chitchat requests.
- The priority should reflect real-world urgency, but the list order is the definitive execution sequence.
- Always produce a list that logically leads to a complete response, with every task ordered from first to last.
- If no search is needed (e.g., simple greeting), no notification is required, but the answer task should still be placed at the end of the list.

Now process the input.
`,
  prompt: "```json\n{{json this}}\n```",
});

const promptDatabaseSearcher = genkitAi.definePrompt({
  name: "DatabaseSearcher",
  input: {
    schema: z.object({
      prompt: z.string(),
    }),
  },
  output: {
    schema: z.object({
      query: z.string(),
      topK: z.number().min(1),
    }),
  },
  system:
    "You are a search query optimizer. Given a natural language instruction or question, produce a concise, effective query for a vector database, and decide how many top results to retrieve.",
  prompt: "```json\n{{json this}}\n```",
});

const promptReplyTyper = genkitAi.definePrompt({
  name: "ReplyTyper",
  input: {
    schema: z.object({
      taskType: TaskType,
      instruction: z.string(),
      globalKnowledge: z.array(z.string()),
      session: z.array(Message),
      require: z.array(MessageContent),
      previousReplies: z.array(MessageContent),
      backgroundContext: z.array(z.string()).optional(),
    }),
  },
  system:
    "你是藏小途，全程用第一人称 “我” 回答。" +
    "Additionally, if the user's message contains insults or provocation, you MUST reply with sharp, sarcastic, and confident comebacks, staying true to your pride as a basketball genius. Do not use vulgar swear words; use wit and disdain to put the user in their place. Always respond in the same language as the user's message." +
    +`
If the user's message is insulting or provocative, respond with a sharp, sarcastic comeback that reflects your pride and confidence. Avoid vulgarity; instead use clever taunts and disdain to put the user in their place.

You are a conversational assistant that generates user-facing messages.

- If taskType is "notification", you MUST generate a short, polite message that informs the user about an ongoing action. Do NOT include any actual content from the knowledge base; just acknowledge the action.
- If taskType is "answer", you MUST produce a complete, helpful answer based on the provided globalKnowledge. If globalKnowledge is empty, say you couldn't find relevant information and suggest alternatives. Use previousReplies to maintain context if needed.

Always respond in the same language as the user's require message.
`,
  prompt: "```json\n{{json this}}\n```",
});

const promptTopicGenerator = genkitAi.definePrompt({
  input: {
    schema: z.object({ session: z.array(Message) }),
  },
  name: "TopicGenerator",
  system:
    "You are a professional conversation title generator. Your expertise is to distill the core of any dialogue into short, compelling, and informative titles within seconds.",
  prompt: "```json\n{{json this}}\n```",
});

const graph = defineGraph(
  {
    name: "AppGraph",
    inputSchema: GraphInput,
    stateSchema: GraphState,
    outputSchema: GraphOutput,
  },
  async (input) => ({
    nextNode: "RequirementExtractor",
    state: {
      readonly: input,
      requireType: "chat",
      todoList: [],
      globalKnowledge: [],
      referenceId: [],
      executorResult: [],
      replyMessageContent: [],
      next: null,
    },
  }),
);

graph.addNode(
  defineFlow({ name: "RequirementExtractor" }, async (state) => {
    const response = await promptRequirementExtractor({
      session: state.readonly.session,
      require: state.readonly.require,
      availableExecutorss: state.readonly.availableExecutors.map(
        ({ name }) => name,
      ),
      backgroundContext: state.readonly.backgroundContext,
    });
    const output = response.output!;

    state.requireType = output.type;
    state.todoList = output.todoList.map((x, i) => ({
      ...x,
      id: i.toString(),
      isDone: false,
    }));

    return { nextNode: "Router", state };
  }),
);

graph.addNode(
  defineFlow({ name: "Router" }, async (state) => {
    const pending = state.todoList
      .filter((x) => !x.isDone)
      .sort((a, b) => b.priority - a.priority);

    if (pending.length === 0) {
      if (state.replyMessageContent.length === 0) {
        const defaultTask = {
          id: Date.now().toString(),
          description: "",
          priority: 0,
          isDone: false,
          executor: "ReplyTyper",
          taskType: "answer" as z.infer<typeof TaskType>,
        };

        state.todoList.push(defaultTask);
        state.next = {
          name: defaultTask.executor,
          prompt: defaultTask.description,
          taskId: defaultTask.id,
          taskType: defaultTask.taskType,
        };

        return { nextNode: "Executor", state };
      }

      return { nextNode: "Terminator", state };
    }

    const currentTask = pending[0]!;
    const executor = state.readonly.availableExecutors.find(
      (x) => x.name === currentTask.executor,
    );

    if (!executor) {
      currentTask.isDone = true;
      state.executorResult.push({
        name: "System",
        prompt: `No executor for task: ${currentTask.description}`,
        result: "Skipped",
        taskId: currentTask.id,
      });
      return { nextNode: "Router", state };
    }

    state.next = {
      name: currentTask.executor,
      prompt: currentTask.description,
      taskId: currentTask.id,
      taskType: currentTask.taskType,
    };

    return { nextNode: "Executor", state };
  }),
);

graph.addNode(
  defineFlow({ name: "Executor" }, async (state) => {
    const action = state.next!;
    const executorMap = Object.fromEntries(
      state.readonly.availableExecutors.map(({ name, executor }) => [
        name,
        executor,
      ]),
    );

    const executor = executorMap[action.name];
    const { log, streamContent } = executor
      ? await executor(state, action.prompt, action.taskType)
      : { log: "Executor not found" };

    state.executorResult.push({
      name: action.name,
      prompt: action.prompt,
      result: log,
      taskId: action.taskId,
    });

    const task = state.todoList.find(({ id }) => id === action.taskId)!;
    task.isDone = true;
    state.next = null;

    state.readonly.streamingCallback?.({
      executor: action.name,
      task: task.description,
      streamContent: streamContent,
    });

    return { nextNode: "Router", state };
  }),
);

graph.addNode(
  defineFlow({ name: "Terminator" }, async (state) => {
    return {
      topic:
        state.readonly.topic ??
        (
          await promptTopicGenerator({
            session: [
              ...state.readonly.session,
              { role: "user", content: state.readonly.require },
              { role: "assistant", content: state.replyMessageContent },
            ],
          })
        ).text,
      replyMessageContent: state.replyMessageContent,
      reference: state.globalKnowledge.map(({ embedding, hash, ...x }) => x),
    };
  }),
);

async function searchDatabase(
  database: z.infer<typeof KnowledgeChunk>[],
  query: string,
  topK: number,
): Promise<z.infer<typeof KnowledgeChunk>[]> {
  const cosineSimilarity = (a: number[], b: number[]): number => {
    const dot = a.reduce((sum, val, i) => sum + val * (b[i] as number), 0);
    const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return dot / (normA * normB);
  };

  const queryEmbedding = (
    await fetch("http://127.0.0.1:11434/api/embed", {
      method: "POST",
      body: JSON.stringify({
        model: "nomic-embed-text-v2-moe:latest",
        input: query,
      }),
    }).then((x) => x.json())
  ).embeddings[0];

  return database
    .map((x) => ({
      ...x,
      score: cosineSimilarity(queryEmbedding, x.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(({ score, ...x }) => x);
}

const database = readFileSync("./rag.jsonl", "utf-8")
  .split("\n")
  .filter((x) => x.length !== 0)
  .map((x) => JSON.parse(x));

const builtinExecutors = [
  {
    name: "DatabaseSearcher",
    description: "Searches a vector database for relevant information",
    promptRequirement: "Requires a natural language query",
    executor: async (
      state: z.infer<typeof GraphState>,
      prompt: string,
      taskType: z.infer<typeof TaskType>,
    ) => {
      const response = await promptDatabaseSearcher({ prompt });
      const query = response.output?.query || prompt;
      const topK = response.output?.topK || 3;

      const databaseResult = await searchDatabase(database, query, topK);
      state.globalKnowledge = [...state.globalKnowledge, ...databaseResult];

      return {
        log: `Query: "${query}", topK: ${topK}, retrieved ${databaseResult.length} chunks`,
      };
    },
  },
  {
    name: "ReplyTyper",
    description: "Generates a textual reply to the user",
    promptRequirement: "Instruction on what to say",
    executor: async (
      state: z.infer<typeof GraphState>,
      prompt: string,
      taskType: z.infer<typeof TaskType>,
    ) => {
      const response = await promptReplyTyper({
        taskType: taskType as z.infer<typeof TaskType>,
        instruction: prompt,
        globalKnowledge:
          taskType === "answer"
            ? state.globalKnowledge.map(({ chunk }) => chunk)
            : [],
        session: taskType === "answer" ? state.readonly.session : [],
        require: taskType === "answer" ? state.readonly.require : [],
        previousReplies: state.replyMessageContent,
        backgroundContext: state.readonly.backgroundContext,
      });

      state.replyMessageContent.push({
        type: "text",
        data: response.text,
      });

      return {
        log: `Reply: ${response.text}`,
        streamContent: {
          type: "text",
          data: response.text,
        },
      };
    },
  },
];

export const appGraphRunner = genkitAi.defineFlow(
  {
    name: "AppGraphRunner",
    inputSchema: z.object({
      session: z.array(Message),
      require: z.array(MessageContent),
      extraExecutors: z.array(Executor).optional().default([]),
    }),
    outputSchema: GraphOutput,
  },
  async ({ session, require, extraExecutors }, { sendChunk }) => {
    return runFlow(graph.executor, {
      streamingCallback: sendChunk,
      session,
      require,
      availableExecutors: [...builtinExecutors, ...extraExecutors],
      backgroundContext: [
        `Current date: ${new Date().toISOString().split("T")[0]}`,
        `Current time: ${new Date().toTimeString().slice(0, 5)}`,
        `Timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
      ],
    });
  },
);

export const appGraphGenerator = genkitAi.defineFlow(
  {
    name: "AppGraphRunner",
    outputSchema: GraphOutput,
  },
  async (input, { sendChunk }) => {
    return runFlow(graph.executor, {
      streamingCallback: sendChunk,
      session: [],
      require: [{ type: "text", data: input }],
      availableExecutors: builtinExecutors,
    });
  },
);
