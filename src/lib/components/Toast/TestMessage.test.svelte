<script lang="ts">
	import type { Toast } from './toast.js';

	let { toast }: { toast: Toast } = $props();
</script>

<strong>{toast.type}</strong>
