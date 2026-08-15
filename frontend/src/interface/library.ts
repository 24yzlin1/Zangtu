import { fetchJson, type FetchPayload, type ResponsePayload } from "./utility";

export interface LibraryCategory {
  name: string;
  tibetan: string;
  description: string;
  image: string;
  highlights: string[];
  table: {
    type: string;
    data: string;
  }[];
  category: string;
  targetId: string;
}

export interface GuideTab {
  tab: string;
  name: string;
}

export interface GuideItem {
  tab: string;
  title: string;
  tags: string[];
  description: string;
  category: string;
}

export async function FetchLibraryCategory(
  category: string,
): Promise<FetchPayload<ResponsePayload<LibraryCategory[]>>> {
  return fetchJson("/library", { query: { category } });
}

export async function FetchGuideTabs(): Promise<
  FetchPayload<ResponsePayload<GuideTab[]>>
> {
  fetchJson("/guide/tabs");
  return fetchJson("/guide/tabs");
}

export async function FetchGuideItems(
  tab: string,
): Promise<FetchPayload<ResponsePayload<GuideItem[]>>> {
  return fetchJson("guide", { query: { tab } });
}
