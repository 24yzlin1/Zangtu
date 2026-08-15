<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import * as Tabs from "$lib/components/ui/tabs";
  import * as Item from "$lib/components/ui/item";
  import * as Empty from "$lib/components/ui/empty";

  import {
    RiSearch2Line,
    RiCompass4Line,
    RiPushpinLine,
  } from "remixicon-svelte";
  import { Badge } from "$lib/components/ui/badge";
  import {
    FetchGuideItems,
    FetchGuideTabs,
    type GuideItem,
    type GuideTab,
  } from "@/interface/library";
  import { onMount } from "svelte";

  let tabs: GuideTab[] = $state([]);
  let items: GuideItem[] = $state([]);
  let selectedTab: string = $state("all");

  onMount(() =>
    FetchGuideTabs().then(({ isSucceed, error, payload }) => {
      if (isSucceed) {
        tabs = payload?.payload || [];
      }
      console.log("tabs", $state.snapshot(payload));
    }),
  );

  $effect(() => {
    items = [];

    FetchGuideItems(selectedTab).then(({ isSucceed, error, payload }) => {
      if (isSucceed) {
        console.log(payload, selectedTab);
        items = payload?.payload || [];
      }
    });
  });
</script>

<Empty.Root class={["h-72"]}>
  <Empty.Header>
    <Empty.Media>
      <div class={["size-12"]}>
        <RiCompass4Line />
      </div>
    </Empty.Media>
    <Empty.Title>攻略</Empty.Title>
    <Empty.Description>
      从高原反应到藏地礼仪，从预算规划到摄影机位，我们为你整理最实用的西藏旅行指南，让每一段旅程都从容、安全、有收获。
    </Empty.Description>
  </Empty.Header>
</Empty.Root>

<div
  class={[
    "sticky",
    "top-14",
    "h-14",
    "px-6",
    "flex",
    "items-center",
    "gap-4",
    "bg-background/80",
    "backdrop-blur-xs",
  ]}
>
  <div class={["grow", "overflow-x-scroll", "overflow-y-hidden"]}>
    <Tabs.Root bind:value={selectedTab} class={["w1"]} onValueChange={() => {}}>
      <Tabs.List>
        <Tabs.Trigger value="all">全部</Tabs.Trigger>
        {#each tabs as { tab, name }}
          <Tabs.Trigger value={tab}>{name}</Tabs.Trigger>
        {/each}
      </Tabs.List>
    </Tabs.Root>
  </div>
  <Button size="icon" variant="secondary" onclick={() => {}}>
    <RiSearch2Line />
  </Button>
</div>

{#each items as { title, description, tags }}
  <Item.Root class={["click-link", "rounded-none", "px-6"]}>
    <Item.Title class={["flex-1", "line-clamp-1", "text-left"]}>
      {title}
    </Item.Title>
    <Item.Description class={["w-full"]}>
      {description}
    </Item.Description>
    <Item.Content class={["w-full", "flex-row", "overflow-scroll"]}>
      {#each tags as x}
        <Badge>{x}</Badge>
      {/each}
    </Item.Content>
  </Item.Root>
{/each}

<Item.Root class={["px-6", "py-8"]}>
  <Item.Actions>
    <RiPushpinLine class={["size-9"]} />
  </Item.Actions>
  <Item.Title class={["w-full", "text-left"]}>
    攻略持续更新中，如果你有特别想了解的内容，欢迎在智能体中提问。藏小途会根据你的需求为你定制专属建议。
  </Item.Title>
  <Item.Description></Item.Description>
</Item.Root>
