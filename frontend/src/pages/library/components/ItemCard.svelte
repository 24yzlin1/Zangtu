<script lang="ts">
  import type { Component } from "svelte";

  import * as Item from "$lib/components/ui/item";
  import { Badge } from "$lib/components/ui/badge";

  import {
    RiCalendarLine,
    RiMapPin3Line,
    RiTimeLine,
    RiBookShelfLine,
    RiCircleLine,
    RiFileDamageLine,
  } from "remixicon-svelte";

  const iconMap: Record<string, Component> = {
    time: RiTimeLine,
    region: RiMapPin3Line,
    category: RiBookShelfLine,
    era: RiCalendarLine,
  };

  const {
    image,
    name,
    tibetan,
    description,
    table,
    highlights,
  }: {
    image?: string;
    name?: string;
    tibetan?: string;
    description?: string;
    table?: {
      type: string;
      data: string;
    }[];
    highlights?: string[];
  } = $props();
</script>

<Item.Root class={["px-12", "h-144"]}>
  <Item.Header>
    <div
      class={[
        "h-67",
        "w-full",
        "bg-muted",
        "flex",
        "items-center",
        "justify-center",
        "text-7xl",
      ]}
    >
      <img
        class={["w-full", "h-full", "object-cover"]}
        src={image}
        alt=""
        onerror={(e) => {
          (e.currentTarget as HTMLElement).style.display = "none";
          (e.currentTarget.nextElementSibling as HTMLElement).style.display =
            "block";
        }}
      />
      <RiFileDamageLine class={"size-9 hidden"} />
    </div>
  </Item.Header>
  <Item.Title>
    {name}
  </Item.Title>
  <Item.Title>
    {tibetan}
  </Item.Title>
  {#if description}
    <Item.Description class={["w-full", "line-clamp-none"]}>
      {description}
    </Item.Description>
  {/if}
  {#if table}
    <Item.Content class={["w-full"]}>
      {#each table as { type, data }}
        {@const Icon = iconMap[type] || RiCircleLine}
        <div class={["flex", "gap-3.5"]}>
          <Item.Actions>
            <Icon class={["size-4"]} />
          </Item.Actions>
          <Item.Title class={["flex-1", "line-clamp-1", "text-left"]}>
            {data}
          </Item.Title>
        </div>
      {/each}
    </Item.Content>
  {/if}
  {#if highlights}
    <Item.Content class={["w-full", "flex-row", "overflow-scroll"]}>
      {#each highlights as x}
        <Badge>{x}</Badge>
      {/each}
    </Item.Content>
  {/if}
</Item.Root>
