import { writable, type Writable } from "svelte/store";
import type { User } from "./interface/authorize";

export const userStore: Writable<{
  user: User;
  token: string;
} | null> = writable(null);
