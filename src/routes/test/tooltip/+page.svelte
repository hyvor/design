<script lang="ts">
	import Tooltip from '$lib/components/Tooltip/Tooltip.svelte';
	import IconInfoCircle from '@hyvor/icons/IconInfoCircle';
</script>

<!-- Tooltip edge-overflow test: icons pinned to the far edges of the viewport -->
<div class="row top">
	<Tooltip text="Top-left icon, position top, with a fairly long tooltip text" position="top">
		<IconInfoCircle size={20} />
	</Tooltip>

	<Tooltip text="Top-right icon, position top, with a fairly long tooltip text" position="top">
		<IconInfoCircle size={20} />
	</Tooltip>
</div>

<div class="row middle">
	<Tooltip text="Right-most icon, position top, with a fairly long tooltip text" position="top">
		<IconInfoCircle size={20} />
	</Tooltip>
</div>

<div class="row bottom">
	<Tooltip text="Bottom-left icon, position top, with a fairly long tooltip text" position="top">
		<IconInfoCircle size={20} />
	</Tooltip>

	<Tooltip text="Bottom-right icon, position top, with a fairly long tooltip text" position="top">
		<IconInfoCircle size={20} />
	</Tooltip>
</div>

<style>
	.row {
		display: flex;
		justify-content: space-between;
		padding: 60px 10px;
	}
	.middle {
		justify-content: flex-end;
		margin-top: 40vh;
	}
	.bottom {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
	}
</style>
