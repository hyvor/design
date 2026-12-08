<script>
	import CodeBlock from '$lib/components/CodeBlock/CodeBlock.svelte';
	import Table from '$lib/components/Table/Table.svelte';
	import TableRow from '$lib/components/Table/TableRow.svelte';
</script>

<h1>Cloud Context</h1>

<p>
	The <code>CloudContext</code> component is used to provide user and organization context to the
	other Cloud components. It is generally used in <strong>Consoles</strong>. Once the required data
	is loaded from the backend, all the other components must be wrapped inside the
	<code>CloudContext</code> component to function properly.
</p>

<CodeBlock
	code={`
    {#if loading}
        <ANiceLoader />
    {:else}

        <CloudContext
            instance={...}
            user={...}
            organization={...}
        >
            
            <!-- other cloud components can be used now -->
            <HyvorBar />
        
        </CloudContext>

    {/if}
`}
/>

<p>You may use the cloud context data in your components:</p>

<CodeBlock
	code={`
    import { getCloudContext } from '@hyvor/design/cloud';

    const cloudContext = getCloudContext();
`}
/>

<h2 id="hyvor-bar">HyvorBar</h2>

<p>
	<code>HyvorBar</code> is the top bar of HYVOR Consoles. It must be used inside
	<code>CloudContext</code>.
</p>

<Table columns="2fr 2fr 4fr">
	<TableRow head>
		<div>Name</div>
		<div>Default</div>
		<div>Description</div>
	</TableRow>

	<TableRow>
		<div><code>url</code></div>
		<div><code>/console</code></div>
		<div>Where clicking the logo takes the user.</div>
	</TableRow>

	<TableRow>
		<div><code>logo</code></div>
		<div></div>
		<div>Custom logo URL. Defaults to the product logo of the instance.</div>
	</TableRow>

	<TableRow>
		<div><code>config</code></div>
		<div><code>{'{}'}</code></div>
		<div>
			Extra options: <code>name</code>, <code>docs</code>, <code>chat</code>, <code>g2</code>.
		</div>
	</TableRow>

	<TableRow>
		<div><code>minimal</code></div>
		<div><code>false</code></div>
		<div>
			Only shows the logo/name, organization switcher, and the user dropdown. The product switcher,
			support, updates, and notices are hidden, and their API calls (including the bar init request)
			are skipped.
		</div>
	</TableRow>
</Table>

<CodeBlock
	code={`
    <HyvorBar minimal />
`}
/>
