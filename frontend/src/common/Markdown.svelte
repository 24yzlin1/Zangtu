<script lang="ts">
  import { marked } from "marked";

  const { markdown }: { markdown?: string } = $props();
</script>

<article
  class={["m-auto", "prose", "dark:prose-invert", "prose-neutral", "prose-sm"]}
>
  {@html marked(markdown || "")}
</article>
