<script lang="ts">
	import { tick, onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props {
		text?: string;
		position?: 'top' | 'bottom' | 'left' | 'right';
		color?: 'black' | 'accent' | 'soft' | 'danger';
		show?: boolean;
		maxWidth?: number;
		disabled?: boolean;
		delay?: number;
		children?: Snippet;
		tooltip?: Snippet;
		wrapperProps?: HTMLAttributes<HTMLDivElement>;
	}

	let {
		text = '',
		position = 'top',
		color = 'black',
		show = $bindable(false),
		maxWidth = 300,
		disabled = false,
		delay = 100,
		children,
		tooltip,
		wrapperProps = {}
	}: Props = $props();

	let wrap: HTMLDivElement | undefined = $state();
	let tooltipEl: HTMLDivElement | undefined = $state();
	let showTimeout: ReturnType<typeof setTimeout>;
	const tooltipId = $props.id();

	const VIEWPORT_MARGIN = 8;
	const CARET_EDGE_OFFSET = 14;

	function positionTooltip() {
		if (wrap && tooltipEl && show) {
			const wrapRect = wrap.getBoundingClientRect();
			const tooltipRect = tooltipEl.getBoundingClientRect();

			let top, left;

			if (position === 'top' || position === 'bottom') {
				const topVal = wrapRect.top - tooltipRect.height - 10;
				const leftVal = wrapRect.left + wrapRect.width / 2 - tooltipRect.width / 2;

				top = position === 'top' ? topVal : wrapRect.bottom + 10;

				// keep the tooltip inside the viewport horizontally
				const maxLeft = document.documentElement.clientWidth - tooltipRect.width - VIEWPORT_MARGIN;
				left = Math.max(VIEWPORT_MARGIN, Math.min(leftVal, maxLeft));

				// keep the caret pointing at the center of the trigger
				const wrapCenter = wrapRect.left + wrapRect.width / 2;
				const caretLeft = Math.max(
					CARET_EDGE_OFFSET,
					Math.min(wrapCenter - left, tooltipRect.width - CARET_EDGE_OFFSET)
				);
				tooltipEl.style.setProperty('--caret-left', caretLeft + 'px');
			}

			if (position === 'left' || position === 'right') {
				const topVal = wrapRect.top + wrapRect.height / 2 - tooltipRect.height / 2;
				const leftVal = wrapRect.left - tooltipRect.width - 10;

				top = topVal;
				left = position === 'left' ? leftVal : wrapRect.right + 10;
			}

			tooltipEl.style.top = top + 'px';
			tooltipEl.style.left = left + 'px';
		}
	}

	function handleMouseEnter() {
		if (!disabled) {
			clearTimeout(showTimeout);
			showTimeout = setTimeout(async () => {
				show = true;
				await tick();
				positionTooltip();
			}, delay);
		}
	}

	function handleMouseLeave() {
		clearTimeout(showTimeout);
		show = false;
	}

	$effect(() => {
		if (text) {
			tick().then(() => {
				positionTooltip();
			});
		}
	});

	onMount(() => {
		positionTooltip();
		document.addEventListener('scroll', positionTooltip);

		return () => {
			clearTimeout(showTimeout);
			document.removeEventListener('scroll', positionTooltip);
		};
	});
</script>

<div
	class="tooltip-wrap {color}"
	onmouseenter={handleMouseEnter}
	onmouseleave={handleMouseLeave}
	aria-describedby={!disabled && show ? tooltipId : undefined}
	bind:this={wrap}
	{...wrapperProps}
>
	{@render children?.()}

	{#if !disabled && show}
		<div
			id={tooltipId}
			class="tooltip {position}"
			style:max-width={maxWidth + 'px'}
			bind:this={tooltipEl}
			role="tooltip"
			transition:fade={{ duration: 100 }}
		>
			{#if tooltip}
				{@render tooltip()}
			{:else}
				{text}
			{/if}
		</div>
	{/if}
</div>

<style>
	.tooltip-wrap {
		display: inline-flex;
		align-items: center;
		position: relative;

		--local-bg: #24292f;
		--local-color: #fff;
	}

	.tooltip-wrap.soft {
		--local-bg: var(--accent-light);
		--local-color: var(--accent);
	}

	.tooltip-wrap.accent {
		--local-bg: var(--accent);
		--local-color: var(--accent-text);
	}

	.tooltip-wrap.danger {
		--local-bg: var(--red-dark);
		--local-color: var(--text-white);
	}

	.tooltip {
		position: fixed;
		width: max-content;
		background-color: var(--local-bg);
		color: var(--local-color);
		padding: 8px 20px;
		border-radius: 20px;
		font-size: 14px;
		z-index: 10000;
	}

	.tooltip:after {
		content: '';
		position: absolute;
		border: 4px solid transparent;
	}
	.tooltip.top:after {
		top: 100%;
		border-top-color: var(--local-bg);
		left: var(--caret-left, 50%);
		transform: translateX(-50%);
	}

	.tooltip.bottom:after {
		bottom: 100%;
		border-bottom-color: var(--local-bg);
		left: var(--caret-left, 50%);
		transform: translateX(-50%);
	}

	.tooltip.left:after {
		left: 100%;
		top: 50%;
		transform: translateY(-50%);
		border-left-color: var(--local-bg);
		margin-left: -1px;
	}

	.tooltip.right:after {
		right: 100%;
		top: 50%;
		transform: translateY(-50%);
		border-right-color: var(--local-bg);
		margin-right: -1px;
	}
</style>
