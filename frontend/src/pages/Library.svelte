<script lang="ts">
  import { push } from "svelte-spa-router";

  import * as Item from "$lib/components/ui/item";

  import Description, {
    descriptions,
  } from "./library/components/Description.svelte";
</script>

{#each Object.keys(descriptions) as key}
  <Item.Root
    class={["p-0", "rounded-none", "click-link"]}
    onclick={() => push("/library/" + key)}
  >
    <Description {key} />
  </Item.Root>
{/each}
