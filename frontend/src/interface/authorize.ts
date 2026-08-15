import { fetchJson, type FetchPayload, type ResponsePayload } from "./utility";

export interface User {
  id: string;
  username: string;
  password: string;
  metadata: {
    createdAt: string;
    lastLoginAt: string;
  };
  profile: Record<string, string>;
}

export async function register(
  username: string,
  password: string,
  profile?: Record<string, string>,
): Promise<
  FetchPayload<
    ResponsePayload<{
      token: string;
      user: User;
    }>
  >
> {
  return fetchJson("/authorize/register", {
    method: "POST",
    body: { username, password, profile },
  });
}

export async function login(
  username: string,
  password: string,
): Promise<
  FetchPayload<
    ResponsePayload<{
      token: string;
      user: User;
    }>
  >
> {
  return fetchJson("/authorize/login", {
    method: "POST",
    body: { username, password },
  });
}

export async function loadUser(token?: string): Promise<
  FetchPayload<
    ResponsePayload<{
      token: string;
      user: User;
    }>
  >
> {
  return fetchJson("/authorize/profile", {
    method: "GET",
    exteaHeaders: { Authorization: "Bearer " + token },
  });
}

export async function updateProfile(
  profile: Record<string, string>,
  token?: string,
): Promise<
  FetchPayload<
    ResponsePayload<{
      token: string;
      user: User;
    }>
  >
> {
  return fetchJson("/authorize/profile", {
    method: "PUT",
    body: profile,
    exteaHeaders: { Authorization: "Bearer " + token },
  });
}
