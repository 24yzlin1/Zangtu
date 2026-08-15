<script lang="ts">
  import Router, { pop, push, router } from "svelte-spa-router";
  import wrap from "svelte-spa-router/wrap";
  import { ModeWatcher } from "mode-watcher";

  import Home from "@/pages/Home.svelte";
  import User from "@/pages/User.svelte";
  import Guide from "@/pages/Guide.svelte";
  import Agent from "@/pages/Agent.svelte";
  import Library from "@/pages/Library.svelte";
  import Category from "@/pages/library/Category.svelte";

  import {
    RiArrowLeftLine,
    RiCircleLine,
    RiLoader4Line,
    RiMenu2Line,
  } from "remixicon-svelte";

  import * as Tabs from "$lib/components/ui/tabs";
  import * as Avatar from "$lib/components/ui/avatar";
  import * as ButtonGroup from "$lib/components/ui/button-group";
  import * as Drawer from "$lib/components/ui/drawer";
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";

  import { userStore } from "@/store";
  import { loadUser, login, register } from "@/interface/authorize";
  import { onMount } from "svelte";

  let isShowMenu = $state(false);
  let isShowLogin = $state(false);

  let headerHeight = $state(0);
  let bodyHeight = $state(0);
  let footerHeight = $state(0);
  let screenHeight = $state(window.innerHeight);

  let loginTabOption = $state("login");
  let loginLoading = $state(false);
  let loginNickname = $state("");
  let loginUsername = $state("");
  let loginPassword = $state("");

  window.addEventListener("resize", () => (screenHeight = window.innerHeight));
  let footerMargin = $derived(
    Math.max(0, screenHeight - headerHeight - bodyHeight - footerHeight),
  );

  onMount(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      return;
    }

    loadUser(token).then(({ isSucceed, error, payload }) => {
      if (isSucceed) {
        if (payload?.payload) {
          userStore.set(payload.payload);
        } else {
          userStore.set(null);
          alert(payload?.message);
        }
      } else {
        alert(error);
      }
    });
  });

  const menu: [string, [string, string][]][] = [
    [
      "导航",
      [
        ["首页", "/"],
        ["攻略", "/guide"],
        ["智能体", "/agent"],
        ["数据库", "/library"],
      ],
    ],
    [
      "数据库",
      [
        ["传统节日", "/library/festivals"],
        ["非遗文化", "/library/heritage"],
        ["藏地艺术", "/library/art"],
        ["人文故事", "/library/stories"],
      ],
    ],
  ];
</script>

<ModeWatcher />

{@render header()}
<main class={["max-w-211", "mx-auto"]} bind:clientHeight={bodyHeight}>
  <Router
    routes={{
      "/": Home,
      "/user": wrap({
        component: User,
        props: {
          showLoginCallback: (x: boolean) => (isShowLogin = x),
        },
      }),
      "/guide": Guide,
      "/agent": Agent,
      "/library": Library,
      "/library/:category": Category,
    }}
  />
</main>
{@render footer()}

<Drawer.Root bind:open={isShowMenu}>
  <Drawer.Overlay
    class={["bg-background/80"]}
    onclick={() => (isShowMenu = !isShowMenu)}
  >
    <nav
      class={["flex", "flex-col", "gap-12", "overflow-auto", "px-8", "py-32"]}
    >
      {#each menu as [k, v]}
        <div class={["flex", "flex-col", "gap-3"]}>
          <div class={["text-muted-foreground", "text-sm", "font-medium"]}>
            {k}
          </div>
          {#each v as x}
            <button
              onclick={() => push(x[1])}
              class={[
                "click-link",
                "text-2xl",
                "font-medium",
                "text-start",
                "hover:bg-transparent",
                "active:bg-transparent",
              ]}
            >
              {x[0]}
            </button>
          {/each}
        </div>
      {/each}
    </nav>
  </Drawer.Overlay>
</Drawer.Root>

{#snippet header()}
  <header
    bind:clientHeight={headerHeight}
    class={[
      "h-14",
      "px-6",
      "sticky",
      "z-9",
      "top-0",
      "flex",
      "items-center",
      "justify-between",
      "bg-background/80",
      "backdrop-blur-xs",
    ]}
  >
    <div>
      <ButtonGroup.Root>
        {#if router.location !== "/"}
          <Button onclick={pop} variant="secondary">
            <RiArrowLeftLine />
          </Button>
        {/if}
        <Button onclick={() => (isShowMenu = true)} variant="secondary">
          <RiMenu2Line />
          {#if router.location === "/"}
            藏途
          {/if}
        </Button>
      </ButtonGroup.Root>
    </div>
    {#if router.location !== "/user"}
      <div>
        {#if $userStore === null}
          <Button
            variant="secondary"
            size="default"
            onclick={() => (isShowLogin = true)}
          >
            登录
          </Button>
        {:else}
          <Button variant="ghost" size="icon" onclick={() => push("/user")}>
            <Avatar.Root class={["size-9"]}>
              <Avatar.Image src={$userStore.user.profile.avatar} />
              <Avatar.Fallback>
                {($userStore.user.profile.nickname || $userStore.user.username)
                  .charAt(0)
                  .toUpperCase()}
              </Avatar.Fallback>
            </Avatar.Root>
          </Button>
        {/if}
      </div>
    {/if}
  </header>
{/snippet}

{#snippet footer()}
  <footer
    bind:clientHeight={footerHeight}
    class={["p-4", "flex", "items-center", "justify-center"]}
    style:margin-top={`${footerMargin}px`}
  >
    <div
      class={[
        "rounded-4xl",
        "text-sm",
        "font-medium",
        "flex",
        "items-center",
        "justify-center",
        "bg-secondary",
        "h-9",
        "gap-1.5",
        "px-3",
        "opacity-50",
      ]}
    >
      <RiCircleLine class={["size-4"]} />
      覆盖 30+ 西藏目的地
      <RiCircleLine class={["size-4"]} />
    </div>
  </footer>
{/snippet}

<Drawer.Root
  bind:open={isShowLogin}
  onOpenChange={() => {
    loginTabOption = "login";
    loginUsername = "";
    loginPassword = "";
  }}
>
  <Drawer.Content class={["px-8", "h-[67vh]"]}>
    <Drawer.Title class={["px-4", "py-8"]}>
      <Tabs.Root
        bind:value={loginTabOption}
        onValueChange={() => {
          loginUsername = "";
          loginPassword = "";
        }}
      >
        <Tabs.List>
          <Tabs.Trigger value="login">登录</Tabs.Trigger>
          <Tabs.Trigger value="register">注册</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
    </Drawer.Title>
    {#if loginTabOption === "login"}
      <div class={["h-full", "px-4"]}>
        <div class={["flex", "flex-col", "gap-3", "w-full"]}>
          <div class={["flex", "flex-col", "gap-3"]}>
            <Label for="account">账号</Label>
            <Input id="account" bind:value={loginUsername} />
          </div>
          <div class={["flex", "flex-col", "gap-3"]}>
            <Label for="password">密码</Label>
            <Input id="password" type="password" bind:value={loginPassword} />
          </div>
        </div>
      </div>
      <Drawer.Footer class={["px-4", "py-8"]}>
        <Button
          disabled={loginLoading}
          onclick={() => {
            loginLoading = true;
            login(loginUsername, loginPassword)
              .then(({ isSucceed, error, payload }) => {
                if (isSucceed) {
                  if (payload?.payload) {
                    userStore.set(payload.payload);
                    localStorage.setItem("token", payload.payload.token);
                    push("/user");
                    isShowLogin = false;
                  } else {
                    alert(payload?.message);
                  }
                } else {
                  alert(error);
                }
              })
              .finally(() => (loginLoading = false));
          }}
        >
          {#if loginLoading}
            <RiLoader4Line class={["animate-spin"]} />
          {/if}
          登录
        </Button>
      </Drawer.Footer>
    {/if}
    {#if loginTabOption === "register"}
      <div class={["h-full", "px-4"]}>
        <div class={["flex", "flex-col", "gap-3", "w-full"]}>
          <div class={["flex", "flex-col", "gap-3"]}>
            <Label for="name">姓名</Label>
            <Input id="name" bind:value={loginNickname} />
          </div>
          <div class={["flex", "flex-col", "gap-3"]}>
            <Label for="account">账号</Label>
            <Input id="account" bind:value={loginUsername} />
          </div>
          <div class={["flex", "flex-col", "gap-3"]}>
            <Label for="password">密码</Label>
            <Input id="password" type="password" bind:value={loginPassword} />
          </div>
        </div>
      </div>
      <Drawer.Footer class={["px-4", "py-8"]}>
        <Button
          disabled={loginLoading}
          onclick={() => {
            loginLoading = true;
            register(loginUsername, loginPassword, { nickname: loginNickname })
              .then(({ isSucceed, error, payload }) => {
                if (isSucceed) {
                  if (payload?.payload) {
                    userStore.set(payload.payload);
                    localStorage.setItem("token", payload.payload.token);
                    push("/user");
                    isShowLogin = false;
                  } else {
                    alert(payload?.message);
                  }
                } else {
                  alert(error);
                }
              })
              .finally(() => (loginLoading = false));
          }}
        >
          {#if loginLoading}
            <RiLoader4Line class={["animate-spin"]} />
          {/if}
          注册</Button
        >
      </Drawer.Footer>
    {/if}
  </Drawer.Content>
</Drawer.Root>
