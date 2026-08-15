<script lang="ts">
  import { onMount } from "svelte";
  import { replace } from "svelte-spa-router";

  import {
    createChat,
    deleteChat,
    fetchChat,
    fetchSessions,
    type Message,
    type MessageContent,
  } from "@/interface/agent";

  import Button from "$lib/components/ui/button/button.svelte";
  import * as Item from "$lib/components/ui/item";
  import * as Drawer from "$lib/components/ui/drawer";
  import * as InputGroup from "$lib/components/ui/input-group";
  import * as RadioGroup from "$lib/components/ui/radio-group";

  import Markdown from "@/common/Markdown.svelte";

  import {
    RiAddLine,
    RiChatHistoryLine,
    RiCloseLine,
    RiFileList2Line,
    RiHeartLine,
    RiLoader4Line,
    RiRouteLine,
    RiSendPlane2Line,
    RiUploadCloud2Line,
  } from "remixicon-svelte";
  import { userStore } from "@/store";

  onMount(() => {
    if ($userStore === null) {
      replace("/user");
    }
  });

  const uploadTodo = [
    {
      icon: RiFileList2Line,
      title: "总结对话",
      action: () => {
        userInput = "请总结我们刚才的对话内容。";
        send();
        isShowUpload = false;
      },
    },
    {
      icon: RiHeartLine,
      title: "导入兴趣偏好",
      action: () => {
        userInput = "我想导入我的旅行兴趣偏好，请帮我设置。";
        send();
        isShowUpload = false;
      },
    },
    {
      icon: RiRouteLine,
      title: "生成行程规划",
      action: () => {
        userInput = "根据我的偏好生成一个西藏行程规划。";
        send();
        isShowUpload = false;
      },
    },
    {
      icon: RiUploadCloud2Line,
      title: "上传文件",
      action: () => {
        userInput = "我要上传文件，包含我的旅行资料。";
        send();
        isShowUpload = false;
      },
    },
  ];

  const placeholderMessage: Message = {
    role: "assistant",
    content: [
      {
        type: "text",
        data: "我信奉极致的胜利，讨厌拖泥带水。既然你找到我，就别指望听那些软绵绵的建议。西藏？我感兴趣。告诉我你的野心，我会给你匹配一条配得上冠军的路线。",
      },
      {
        type: "text",
        data: "下面是几个我勉强愿意回答的问题，挑一个吧。",
      },
    ],
  };

  const placeholderExample = [
    "第一次去西藏，推荐 7 天的行程怎么安排？",
    "预算 5000 元左右，适合走什么线路？",
    "想去珠峰大本营，需要准备什么？",
  ];

  let isShowHistory = $state(false);
  let isShowUpload: boolean = $state(false);
  let isStreaming: boolean = $state(false);

  let selectedSessionKey: string = $state("");
  let topic: string = $state("未命名对话");
  let session: Message[] = $state([]);
  let userInput: string = $state("");
  let sessions: Record<
    string,
    { id: string; topic: string; session: Message[] }
  > = $state({});

  let streamReply: MessageContent[] = $state([]);

  function newChat() {
    selectedSessionKey = "";
    topic = "未命名对话";
    session = [];
  }

  async function send() {
    if (isStreaming || userInput.length === 0) {
      return;
    }

    isStreaming = true;

    if (session.length === 0) {
      if ($userStore === null) {
        selectedSessionKey = new Date().toISOString();
        sessions[selectedSessionKey] = {
          id: selectedSessionKey,
          topic,
          session,
        };
      } else {
        const { isSucceed, error, payload } = await createChat(
          $userStore.token,
        );

        if (!isSucceed) {
          alert(error);
          return;
        }

        if (!payload?.payload) {
          alert(payload?.message);
          return;
        }

        selectedSessionKey = payload.payload.id;
        sessions[selectedSessionKey] = {
          id: selectedSessionKey,
          topic,
          session,
        };
      }
    }

    const input: string = userInput;
    userInput = "";

    session = [
      ...session,
      {
        role: "user",
        content: [{ type: "text", data: input }],
      },
    ];

    fetchChat(
      selectedSessionKey,
      [{ type: "text", data: input }],
      (x) => {
        if (x.streamContent) {
          streamReply = [...streamReply, x.streamContent];
        }
      },
      $userStore?.token,
    )
      .then(({ isSucceed, payload }) => {
        if (isSucceed && payload) {
          session = [
            ...session,
            {
              role: "assistant",
              content: payload.replyMessageContent,
              reference: payload.reference,
            },
          ];
          topic = payload.topic;
        }
      })
      .finally(() => {
        isStreaming = false;
        streamReply = [];
        sessions[selectedSessionKey].session = session;
      });
  }
</script>

<div
  class={[
    "z-9",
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
  <Button
    variant="secondary"
    size="icon"
    disabled={isStreaming}
    onclick={() => {
      isShowHistory = true;
      fetchSessions($userStore?.token).then(({ isSucceed, error, payload }) => {
        if (isSucceed) {
          if (payload?.payload) {
            sessions = Object.fromEntries(
              payload.payload.map(({ id, topic, session }) => [
                id,
                {
                  id,
                  topic,
                  session,
                },
              ]),
            );
          } else {
            alert(payload?.message);
          }
        } else {
          alert(error);
        }
      });
    }}
  >
    <RiChatHistoryLine />
  </Button>
  <p class={["text-sm", "font-semibold", "line-clamp-1"]}>{topic}</p>
</div>
<div class={["mb-20", "p-6", "flex", "flex-col", "gap-4"]}>
  {@render placeholder()}
  {#each session as x}
    {@render chatMessage(x)}
  {/each}
  {#if isStreaming}
    {@render chatMessage({
      role: "assistant",
      content: streamReply,
    })}
  {/if}
</div>

<div
  class={[
    "fixed",
    "bottom-0",
    "w-full",
    "p-6",
    "z-9",
    "bg-background/80",
    "backdrop-blur-xs",
  ]}
>
  <InputGroup.Root
    onkeydown={(e) => {
      if (e.key === "Enter") {
        send();
      }
    }}
  >
    <InputGroup.Textarea
      class={["p-3"]}
      bind:value={userInput}
      disabled={isStreaming}
    />
    <InputGroup.Addon align="block-end" class={["flex", "justify-end"]}>
      <Button
        size="icon"
        variant="outline"
        disabled={isStreaming}
        onclick={() => (isShowUpload = true)}
      >
        <RiAddLine />
      </Button>
      <Button
        size="icon"
        disabled={isStreaming || userInput.length === 0}
        onclick={send}
      >
        {#if isStreaming}
          <RiLoader4Line class={["animate-spin"]} />
        {:else}
          <RiSendPlane2Line />
        {/if}
      </Button>
    </InputGroup.Addon>
  </InputGroup.Root>
</div>

<Drawer.Root bind:open={isShowHistory}>
  <Drawer.Content class={["px-8", "h-[67vh]"]}>
    <div class={["mt-8", "h-full", "overflow-y-scroll"]}>
      <RadioGroup.Root bind:value={selectedSessionKey} class={["gap-0"]}>
        {#if selectedSessionKey === ""}
          <Item.Root class={["click-link"]}>
            <Item.Media class={["size-8"]}>
              <RadioGroup.Item value={""} />
            </Item.Media>
            <Item.Title class={["flex-1", "line-clamp-1", "text-left"]}>
              未命名对话
            </Item.Title>
            <Item.Actions>
              <Button variant="destructive" size="icon" disabled={true}>
                <RiCloseLine />
              </Button>
            </Item.Actions>
          </Item.Root>
        {/if}
        {#each Object.entries(sessions) as [k, v]}
          <Item.Root
            class={["click-link"]}
            onclick={() => {
              topic = v.topic;
              selectedSessionKey = k;
              session = sessions[selectedSessionKey].session;
            }}
          >
            <Item.Media class={["size-8"]}>
              <RadioGroup.Item value={k} />
            </Item.Media>
            <Item.Title class={["flex-1", "line-clamp-1", "text-left"]}>
              {v.topic}
            </Item.Title>
            <Item.Actions>
              <Button
                variant="destructive"
                size="icon"
                onclick={(e) => {
                  e.stopPropagation();
                  deleteChat(k, $userStore?.token).then(
                    ({ isSucceed, error, payload }) => {
                      if (isSucceed && payload?.payload.isDeleted) {
                        newChat();
                        delete sessions[k];
                      } else {
                        alert(error || payload?.message);
                      }
                    },
                  );
                }}
              >
                <RiCloseLine />
              </Button>
            </Item.Actions>
          </Item.Root>
        {/each}
      </RadioGroup.Root>
    </div>
    <Drawer.Footer class={["px-4", "py-8"]}>
      <Button onclick={newChat}>新对话</Button>
    </Drawer.Footer>
  </Drawer.Content>
</Drawer.Root>

<Drawer.Root bind:open={isShowUpload}>
  <Drawer.Content class={["px-8", "h-[67vh]"]}>
    <div class={["mt-8"]}>
      {#each uploadTodo as x}
        <Item.Root class={["click-link"]} onclick={x.action}>
          <Item.Media class={["size-9"]}>
            {@const Icon = x.icon}
            <Icon class={["size-4"]} />
          </Item.Media>
          <Item.Title class={["flex-1", "line-clamp-1", "text-left"]}>
            {x.title}
          </Item.Title>
        </Item.Root>
      {/each}
    </div>
  </Drawer.Content>
</Drawer.Root>

{#snippet chatMessage(message: Message)}
  <div class={["max-w-[90%]", message.role === "user" ? "ml-auto" : "mr-auto"]}>
    <div>
      {#each message.content as x}
        <Item.Root
          variant="muted"
          class={[
            "py-0",
            "my-1",
            "rounded-none",
            "first:rounded-t-2xl",
            "last:rounded-b-2xl",
          ]}
        >
          <div
            class={[
              "px-0",
              "py-4",
              "w-full",
              "flex",
              "flex-wrap",
              "gap-4",
              message.role === "user" ? "justify-end" : "justify-start",
            ]}
          >
            <Item.Title>
              <Markdown markdown={x.data}></Markdown>
            </Item.Title>
          </div>
        </Item.Root>
      {/each}
    </div>
    {#if message.reference}
      <div class={["overflow-scroll"]}>
        <div class={["flex", "gap-1"]}>
          {#each message.reference as x}
            <Button onclick={() => alert(x.chunk)}>{x.title}</Button>
          {/each}
        </div>
      </div>
    {/if}
  </div>
{/snippet}

{#snippet placeholder()}
  <div>
    {@render chatMessage(placeholderMessage)}
    <div class={["w-[90%]"]}>
      {#each placeholderExample as x}
        <Item.Root
          onclick={() => {
            userInput = x;
            send();
          }}
          class={[
            "click-link",
            "py-0",
            "my-1",
            "bg-secondary",
            "rounded-none",
            "first:rounded-t-2xl",
            "last:rounded-b-2xl",
          ]}
        >
          <div class={["px-0", "py-4", "w-full"]}>
            <Item.Title>
              <Markdown markdown={x}></Markdown>
            </Item.Title>
          </div>
        </Item.Root>
      {/each}
    </div>
  </div>
{/snippet}
