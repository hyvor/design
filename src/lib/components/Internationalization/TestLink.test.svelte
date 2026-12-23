<script lang="ts">
	let { children }: { children: string } = $props();
</script>

<a class="test-link" href="/">{@html children}</a>
