<script module lang="ts">
  import type { Component } from "svelte";

  import {
    RiBook2Line,
    RiAncientGateLine,
    RiCalendarEventLine,
    RiPaletteLine,
  } from "remixicon-svelte";

  export const descriptions: Record<
    string,
    {
      title: string;
      description: string;
      icon: Component;
    }
  > = {
    festivals: {
      title: "传统节日",
      description:
        "藏历新年的隆重、雪顿节的欢腾、望果节的丰收、酥油花灯节的璀璨……西藏的节日是信仰的庆典，也是生活的诗意。我们带你走进每一个节日的背后，感受雪域高原最热烈的生命力。",
      icon: RiCalendarEventLine,
    },
    heritage: {
      title: "非遗文化",
      description:
        "唐卡的笔触、藏戏的唱腔、藏医药的智慧、酥油花的匠心……西藏的非物质文化遗产是活着的文明。我们深入记录、用心呈现，带你读懂雪域高原的精神密码。",
      icon: RiAncientGateLine,
    },
    art: {
      title: "藏地艺术",
      description:
        "从寺庙壁画到唐卡绘制，从藏式建筑到梵音诵唱，西藏的艺术是信仰的视觉化表达。我们为你解析藏地艺术的独特语言，看见雪域文明的美学高度。",
      icon: RiPaletteLine,
    },
    stories: {
      title: "人文故事",
      description:
        "松赞干布的雄才大略、仓央嘉措的情诗传奇、阿沛·阿旺晋美的家国情怀……西藏的历史由人书写。我们讲述这片土地上最动人的故事，让你在风景之外，看见有温度的西藏。",
      icon: RiBook2Line,
    },
  };
</script>

<script lang="ts">
  import * as Empty from "$lib/components/ui/empty";
  import * as Item from "$lib/components/ui/item";

  const { key, variant = "card" }: { key: string; variant?: "card" | "item" } =
    $props();
</script>

{#if descriptions[key]}
  {@const { title, description, icon } = descriptions[key]}
  {#if variant === "card"}
    {@render card(title, description, icon)}
  {/if}
  {#if variant === "item"}
    {@render item(title, description, icon)}
  {/if}
{/if}

{#snippet card(title: string, description: string, icon: Component)}
  {@const Icon = icon}
  <Empty.Root class={["h-72"]}>
    <Empty.Header>
      <Empty.Media>
        <div class={["size-12"]}>
          <Icon />
        </div>
      </Empty.Media>
      <Empty.Title>{title}</Empty.Title>
      <Empty.Description>
        {description}
      </Empty.Description>
    </Empty.Header>
  </Empty.Root>
{/snippet}

{#snippet item(title: string, description: string, icon: Component)}
  {@const Icon = icon}
  <Item.Root class={["px-6", "py-8"]}>
    <Item.Media class={["size-8"]}>
      <Icon class={["size-4"]} />
    </Item.Media>
    <Item.Title class={["flex-1", "line-clamp-1", "text-left"]}>
      {title}
    </Item.Title>
    <Item.Description>
      {description}
    </Item.Description>
  </Item.Root>
{/snippet}
