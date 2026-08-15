<script lang="ts">
  import type { CarouselAPI } from "$lib/components/ui/carousel/context";

  import Autoplay from "embla-carousel-autoplay";
  import Button from "$lib/components/ui/button/button.svelte";
  import * as Carousel from "$lib/components/ui/carousel";
  import * as Item from "$lib/components/ui/item";

  import Description from "./components/Description.svelte";
  import ItemCard from "./components/ItemCard.svelte";
  import { RiCircleLine, RiPushpinLine } from "remixicon-svelte";
  import {
    FetchLibraryCategory,
    type LibraryCategory,
  } from "@/interface/library";
  import { onMount } from "svelte";
  import { userStore } from "@/store";
  import { replace } from "svelte-spa-router";

  const footerMap: Record<string, string> = {
    art: "在西藏，艺术从来不只是「美」的装饰，它是通往信仰的路径、是与神佛对话的方式。当你凝视一尊佛像、一面壁画、一座佛塔，你看到的不仅是艺术，更是一种千年来未曾中断的精神传承。",
    festivals:
      "西藏的节日从来不只是庆典，它们是信仰的呼吸、是族群的记忆、是高原与天空的对话。若你在节日期间来到西藏，请放下相机，先用心感受——那一刻，你也是故事的一部分。",
    heritage:
      "非遗不是陈列在博物馆里的标本，而是活在高原人日常中的呼吸与脉动。当你看见唐卡画师一笔一画的虔诚，听到藏戏艺人高亢的唱腔，你会明白——文明，就是这样代代相传的。",
    stories:
      "西藏的历史从来不只是王侯将相的编年史，更是无数普通人用生命书写的活态记忆。每一个转经的老人、每一个画唐卡的学徒、每一个赶牦牛的牧人，都是这片土地不可替代的篇章。",
  };

  const { params } = $props();

  let carouselApi: CarouselAPI | undefined = $state();
  let currentSlide = $state(0);

  let items: LibraryCategory[] = $state([]);
  onMount(() => {
    if ($userStore === null) {
      replace("/user");
    }

    FetchLibraryCategory(params.category).then(
      ({ isSucceed, error, payload }) => {
        if (isSucceed) {
          items = payload?.payload || [];
        }
      },
    );
  });

  $effect(() => {
    if (carouselApi) {
      currentSlide = carouselApi.selectedScrollSnap();
      carouselApi.on("select", () => {
        currentSlide = carouselApi!.selectedScrollSnap();
      });
    }
  });
</script>

<Description key={params.category} variant="item" />

<Carousel.Root
  opts={{ loop: true }}
  plugins={[Autoplay()]}
  setApi={(x) => (carouselApi = x)}
>
  <Carousel.Content>
    {#each items as x}
      <Carousel.Item>
        <ItemCard {...x} />
      </Carousel.Item>
    {/each}
  </Carousel.Content>
  <div class={["flex", "justify-center"]}>
    {#each items as _, i}
      <Button
        size="icon"
        variant="ghost"
        onclick={() => {
          if (carouselApi) {
            carouselApi.scrollTo(i);
          }
        }}
      >
        <RiCircleLine
          class={[currentSlide === i ? "fill-foreground" : "fill-ring"]}
        />
      </Button>
    {/each}
  </div>
</Carousel.Root>

<Item.Root class={["px-6", "py-8"]}>
  <Item.Actions>
    <RiPushpinLine class={["size-9"]} />
  </Item.Actions>
  <Item.Title class={["w-full", "text-left"]}>
    {footerMap[params.category]}
  </Item.Title>
  <Item.Description></Item.Description>
</Item.Root>
