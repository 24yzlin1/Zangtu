<script lang="ts">
  import * as Avatar from "$lib/components/ui/avatar";
  import * as Item from "$lib/components/ui/item";
  import * as Empty from "$lib/components/ui/empty";
  import { Button } from "$lib/components/ui/button";

  import {
    RiLock2Line,
    RiLogoutCircleLine,
    RiMailLine,
    RiPhoneLine,
  } from "remixicon-svelte";

  import { push } from "svelte-spa-router";
  import { userStore } from "@/store";

  import { updateProfile } from "@/interface/authorize";

  const {
    showLoginCallback,
  }: { showLoginCallback: (isShow: boolean) => void } = $props();
  $effect(() => showLoginCallback($userStore === null));

  let avatarInputElement = $state();
</script>

{#if $userStore === null}
  <Empty.Root class={["h-72"]}>
    <Empty.Header>
      <Empty.Media>
        <div class={["size-12"]}>
          <RiLock2Line />
        </div>
      </Empty.Media>
      <Empty.Title>请先登录</Empty.Title>
      <Empty.Description>
        登录或注册账号后，可以继续访问数据库内容和智能体对话。
      </Empty.Description>
    </Empty.Header>
    <Empty.Content>
      <Button onclick={() => showLoginCallback?.(true)}>登录后继续</Button>
    </Empty.Content>
  </Empty.Root>
{:else}
  {@const profileItems = [
    {
      icon: RiMailLine,
      key: "email",
      name: "邮箱",
    },
    {
      icon: RiPhoneLine,
      key: "phone",
      name: "电话",
    },
  ]}
  <div class={["p-6"]}>
    <Item.Root variant="muted">
      <Item.Media variant="image">
        <Avatar.Root
          size="lg"
          onclick={() => {
            (avatarInputElement as HTMLInputElement).click();
          }}
        >
          <input
            bind:this={avatarInputElement}
            class={["hidden"]}
            type="file"
            oninput={(e) => {
              const reader = new FileReader();
              reader.onload = (e) =>
                updateProfile(
                  { avatar: (e.target?.result as string) || "" },
                  $userStore.token,
                ).then(({ isSucceed, error, payload }) => {
                  if (isSucceed) {
                    if (payload?.payload) {
                      userStore.set(payload.payload);
                    } else {
                      alert(payload?.message);
                    }
                  } else {
                    alert(error);
                  }
                });

              const file = (e.target as HTMLInputElement).files?.item(0);
              if (file) {
                reader.readAsDataURL(file);
              }
            }}
          />

          <Avatar.Image src={$userStore.user.profile.avatar} />
          <Avatar.Fallback>
            {($userStore.user.profile.nickname || $userStore.user.username)
              .charAt(0)
              .toUpperCase()}
          </Avatar.Fallback>
        </Avatar.Root>
      </Item.Media>
      <Item.Title
        onclick={() => {
          const input = prompt("", $userStore.user.profile.nickname);
          if (input) {
            updateProfile({ nickname: input }, $userStore.token).then(
              ({ isSucceed, error, payload }) => {
                if (isSucceed) {
                  if (payload?.payload) {
                    userStore.set(payload.payload);
                  } else {
                    alert(payload?.message);
                  }
                } else {
                  alert(error);
                }
              },
            );
          }
        }}
      >
        {$userStore.user.profile.nickname || $userStore.user.username}
      </Item.Title>
      <div class={["w-full"]}>
        {#each profileItems as { icon, key, name }}
          {@const Icon = icon}
          <Item.Item
            class={["click-link", "p-0"]}
            onclick={() => {
              const input = prompt(name, $userStore.user.profile[key]);
              if (input) {
                const payload: Record<string, string> = {};
                payload[key] = input;
                updateProfile(payload, $userStore.token).then(
                  ({ isSucceed, error, payload }) => {
                    if (isSucceed) {
                      if (payload?.payload) {
                        userStore.set(payload.payload);
                      } else {
                        alert(payload?.message);
                      }
                    } else {
                      alert(error);
                    }
                  },
                );
              }
            }}
          >
            <Item.Media class={["size-8"]}>
              <Icon class={["size-4"]} />
            </Item.Media>
            <Item.Content>
              <Item.Title>{$userStore.user.profile[key] || "未知"}</Item.Title>
            </Item.Content>
          </Item.Item>
        {/each}
      </div>
    </Item.Root>
  </div>

  <Item.Root
    class={["click-link", "rounded-none"]}
    onclick={() => {
      localStorage.removeItem("token");
      userStore.set(null);
      push("/");
    }}
  >
    <Item.Media class={["size-8"]}>
      <RiLogoutCircleLine class={["size-4"]} />
    </Item.Media>
    <Item.Title>登出</Item.Title>
  </Item.Root>
{/if}
