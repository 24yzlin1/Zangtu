<script lang="ts">
  import Autoplay from "embla-carousel-autoplay";

  import * as Carousel from "$lib/components/ui/carousel";
  import * as Item from "$lib/components/ui/item";
  import { Button } from "$lib/components/ui/button";
  import { Badge } from "$lib/components/ui/badge";

  import {
    RiArrowRightLine,
    RiCalendarLine,
    RiFileDamageLine,
    RiMoneyCnyCircleLine,
  } from "remixicon-svelte";
  import { push } from "svelte-spa-router";

  const demoGuides = [
    {
      image:
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600&h=400&fit=crop&crop=center", // 布达拉宫
      title: "文化深度 · 藏地文明溯源",
      description:
        "拉萨 — 山南 — 日喀则，探访古格王朝遗址、桑耶寺、扎什伦布寺，沉浸式体验藏传佛教千年文化。",
      tags: ["文化", "历史", "寺庙", "非遗"],
      days: "7天6晚",
      price: "5,800/人",
      category: "culture",
    },
    {
      image:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop&crop=center", // 雪山
      title: "自然秘境 · 雪域天堂",
      description:
        "林芝 — 波密 — 墨脱，穿行于雅鲁藏布大峡谷、南迦巴瓦峰、然乌湖，感受西藏最极致的自然之美。",
      tags: ["自然", "峡谷", "雪山", "湖泊"],
      days: "8天7晚",
      price: "6,500/人",
      category: "nature",
    },
    {
      image:
        "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&h=400&fit=crop&crop=center", // 圣湖
      title: "朝圣之路 · 心灵洗礼",
      description:
        "拉萨 — 纳木错 — 羊卓雍措 — 扎什伦布寺，转山转水转佛塔，在圣湖与神山之间寻找内心的宁静。",
      tags: ["朝圣", "圣湖", "神山", "心灵"],
      days: "6天5晚",
      price: "4,900/人",
      category: "pilgrim",
    },
    {
      image:
        "https://images.unsplash.com/photo-1511641311-455d2d4d8f?w=600&h=400&fit=crop&crop=center", // 珠峰
      title: "探险挑战 · 勇者征途",
      description:
        "日喀则 — 珠峰大本营 — 吉隆沟 — 冈仁波齐，挑战高海拔徒步，在极限中遇见更强大的自己。",
      tags: ["探险", "珠峰", "徒步", "挑战"],
      days: "10天9晚",
      price: "8,900/人",
      category: "adventure",
    },
    {
      image:
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=600&h=400&fit=crop&crop=center", // 日照金山
      title: "光影采风 · 定格西藏",
      description:
        "拉萨 — 纳木错 — 林芝 — 波密，日出日落、星空银河、人文肖像，为摄影爱好者量身打造的视觉盛宴。",
      tags: ["摄影", "日出", "星空", "人文"],
      days: "9天8晚",
      price: "7,200/人",
      category: "photo",
    },
    {
      image:
        "https://images.unsplash.com/photo-1504384766-8b6d2f6f4f?w=600&h=400&fit=crop&crop=center", // 藏式建筑与人文
      title: "味蕾之旅 · 藏地美食",
      description:
        "拉萨 — 日喀则 — 林芝，从甜茶馆到藏家宴，从糌粑到牦牛肉，用舌尖品味西藏的独特风味。",
      tags: ["美食", "藏餐", "甜茶", "文化"],
      days: "5天4晚",
      price: "3,800/人",
      category: "food",
    },
  ];
</script>

<div
  class={[
    "flex",
    "flex-col",
    "items-center",
    "gap-4",
    "px-6",
    "py-8",
    "text-center",
  ]}
>
  <div>
    <h1
      class={[
        "text-primary",
        "text-4xl",
        "font-semibold",
        "tracking-tight",
        "text-balance",
      ]}
    >
      探索世界屋脊
    </h1>
    <h1
      class={[
        "text-destructive",
        "text-4xl",
        "font-semibold",
        "tracking-tight",
        "text-balance",
      ]}
    >
      遇见心灵圣地
    </h1>
  </div>
  <p class={["text-foreground", "text-base", "text-balance"]}>
    藏途智能体「藏小途」为你量身定制西藏之旅 ——
    基于兴趣、季节与偏好，匹配最懂你的朝圣之路。
  </p>
  <Button onclick={() => push("/agent")}>
    开始智能匹配
    <RiArrowRightLine />
  </Button>
</div>

<Carousel.Root opts={{ loop: true }} plugins={[Autoplay()]}>
  <Carousel.Content>
    {#each demoGuides as { image, title, description, tags, days, price }}
      <Carousel.Item>
        <Item.Root class={["px-12"]}>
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
                  (
                    e.currentTarget.nextElementSibling as HTMLElement
                  ).style.display = "block";
                }}
              />
              <RiFileDamageLine class={"size-9 hidden"} />
            </div>
          </Item.Header>
          <Item.Title>
            {title}
          </Item.Title>
          <Item.Description class={["w-full", "line-clamp-none"]}>
            {description}
          </Item.Description>
          <Item.Content class={["w-full"]}>
            <div class={["flex", "gap-3.5"]}>
              <Item.Actions>
                <RiCalendarLine class={["size-4"]} />
              </Item.Actions>
              <Item.Title class={["flex-1", "line-clamp-1", "text-left"]}>
                {days}
              </Item.Title>
            </div>
            <div class={["flex", "gap-3.5"]}>
              <Item.Actions>
                <RiMoneyCnyCircleLine class={["size-4"]} />
              </Item.Actions>
              <Item.Title class={["flex-1", "line-clamp-1", "text-left"]}>
                {price}
              </Item.Title>
            </div>
          </Item.Content>
          <Item.Content class={["w-full", "flex-row", "overflow-scroll"]}>
            {#each tags as x}
              <Badge>{x}</Badge>
            {/each}
          </Item.Content>
        </Item.Root>
      </Carousel.Item>
    {/each}
  </Carousel.Content>
</Carousel.Root>
