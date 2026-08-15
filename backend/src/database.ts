import fs from "fs";
import path from "path";

export const PROFILE_KEYS = ["nickname", "avatar", "email", "phone"] as const;

export interface User {
  id: string;
  username: string;
  password: string;
  metadata: {
    createdAt: string;
    lastLoginAt: string;
  };
  profile: {
    [K in (typeof PROFILE_KEYS)[number]]?: string;
  };
}

export interface Session {
  id: string;
  topic: string;
  userId: string;
  metadata: {
    createdAt: string;
    lastUpdateAt: string;
  };
  session: any[];
}

class JsonlDatabase<T extends { id: string }> {
  private filePath: string;
  private data: Map<string, T> = new Map();
  private dirty: boolean = false;
  private pendingWrites: number = 0;
  private flushThreshold: number;
  private flushIntervalMs: number;
  private timer: NodeJS.Timeout | null = null;

  constructor(
    filePath: string,
    flushThreshold: number = 1,
    flushIntervalMs: number = 5000,
  ) {
    this.filePath = filePath;
    this.flushThreshold = flushThreshold;
    this.flushIntervalMs = flushIntervalMs;
    this.loadFromFile();
  }

  private loadFromFile(): void {
    try {
      const content = fs.readFileSync(this.filePath, "utf-8");
      const lines = content.split("\n").filter((x) => x.trim() !== "");

      for (const line of lines) {
        const obj: T = JSON.parse(line);
        this.data.set(obj.id, obj);
      }
    } catch (error) {
      this.ensureDirectory();
      fs.writeFileSync(this.filePath, "", "utf-8");
    }
  }

  private ensureDirectory(): void {
    if (!fs.existsSync(path.dirname(this.filePath))) {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    }
  }

  private flush(): void {
    const lines: string[] = [];
    for (const obj of this.data.values()) {
      lines.push(JSON.stringify(obj));
    }

    const content = lines.join("\n") + (lines.length > 0 ? "\n" : "");
    this.ensureDirectory();
    fs.writeFileSync(this.filePath, content, "utf-8");

    this.dirty = false;
    this.pendingWrites = 0;
    this.clearTimer();
  }

  private markDirty(): void {
    this.dirty = true;
    this.pendingWrites++;

    if (this.pendingWrites >= this.flushThreshold) {
      this.flush();
    } else {
      this.scheduleFlush();
    }
  }

  private scheduleFlush(): void {
    if (this.timer) {
      return;
    }

    this.timer = setTimeout(() => {
      if (this.dirty) {
        this.flush();
      }

      this.timer = null;
    }, this.flushIntervalMs);
  }

  private clearTimer(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  findAll(): T[] {
    return Array.from(this.data.values());
  }

  findById(id: string): T | undefined {
    return this.data.get(id);
  }

  findOne(predicate: (item: T) => boolean): T | undefined {
    for (const obj of this.data.values()) {
      if (predicate(obj)) {
        return obj;
      }
    }

    return undefined;
  }

  insert(item: T): boolean {
    if (this.data.has(item.id)) {
      return false;
    }

    this.data.set(item.id, item);
    this.markDirty();

    return true;
  }

  update(id: string, updates: Partial<T>): boolean {
    const existing = this.data.get(id);
    if (!existing) {
      return false;
    }

    const { id: _, ...rest } = updates as any;
    Object.assign(existing, rest);
    this.markDirty();

    return true;
  }

  delete(id: string): boolean {
    if (!this.data.has(id)) {
      return false;
    }

    this.data.delete(id);
    this.markDirty();

    return true;
  }

  forceFlush(): void {
    this.flush();
  }

  close(): void {
    this.clearTimer();
    if (this.dirty) {
      this.flush();
    }
  }
}

export const userDb = new JsonlDatabase<User>("./database/user.jsonl");
export const sessionDb = new JsonlDatabase<Session>("./database/session.jsonl");
