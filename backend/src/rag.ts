import { createHash } from "crypto";
import { appendFileSync, existsSync, readFileSync } from "fs";

const BATCH_SIZE = 100 as const;

interface RagChunk {
  documentId: string;
  title: string;
  chunk: string;
  chunkIndex: number;
  hash: string;
  embedding: number[];
}

function splitDocument(document: string, chunkSize = 512): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < document.length; i += chunkSize) {
    chunks.push(document.slice(i, i + chunkSize));
  }
  return chunks;
}

async function main() {
  const fileContent = readFileSync("./tibet.jsonl", "utf-8");
  const lines = fileContent.split("\n").filter((x) => x.trim() !== "");
  const documents = lines.map((x) => JSON.parse(x));

  const chunks: Omit<RagChunk, "embedding">[] = documents.flatMap(
    ({ title, content }, documentId) =>
      splitDocument(content).map((x, chunkIndex) => ({
        documentId: String(documentId),
        title,
        chunk: x,
        chunkIndex,
        hash: createHash("sha256").update(x, "utf-8").digest("hex"),
      })),
  );

  const existingHashes = new Set<string>();
  if (existsSync("rag.jsonl")) {
    readFileSync("rag.jsonl", "utf-8")
      .split("\n")
      .filter((x) => x.trim() !== "")
      .forEach((x) => {
        try {
          const { hash } = JSON.parse(x);
          existingHashes.add(hash);
        } catch (error) {
          console.error(error);
        }
      });
  }

  const chunksToProcess = chunks.filter(
    ({ hash }) => !existingHashes.has(hash),
  );
  const batchsToProcess = Array.from(
    {
      length: Math.ceil(chunksToProcess.length / BATCH_SIZE),
    },
    (_, i) => chunksToProcess.slice(i, i + BATCH_SIZE),
  );

  for (const batch of batchsToProcess) {
    const { embeddings } = await fetch("http://127.0.0.1:11434/api/embed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "nomic-embed-text-v2-moe:latest",
        input: batch.map((chunk) => chunk.chunk),
      }),
    }).then((x) => x.json());

    const ragChunks = batch.map(({ ...x }, i) => ({
      ...x,
      embedding: embeddings[i],
    }));

    appendFileSync(
      "rag.jsonl",
      ragChunks.map((x) => JSON.stringify(x) + "\n").join(""),
      "utf-8",
    );
  }
}

main().catch(console.error);
