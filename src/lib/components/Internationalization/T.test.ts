import { flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InternationalizationService } from './i18n.js';
import T from './T.svelte';
import TestLink from './TestLink.test.svelte';

// Node 25+ defines its own localStorage global, which hides the one from jsdom
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });

const PAYLOAD = '<img src=x onerror="alert(1)">';

const strings = {
	welcome: 'Hello {name}',
	bold: 'Hello <b>{name}</b>',
	users: '{count, plural, one {# user} other {# users}}'
};

let component: Record<string, any> | undefined;

async function render(key: string, params: Record<string, any>) {
	const i18n = new InternationalizationService([
		{ name: 'English', flag: '', code: 'en', default: true, strings }
	]);
	component = mount(T as any, {
		target: document.body,
		props: { key, params },
		context: new Map([['i18n', i18n]])
	});
	// the first render uses the same params as SSR
	const initial = document.body.innerHTML;

	// then, it is re-rendered on mount with the frontend params
	flushSync();
	await tick();
	await tick();

	return { initial, body: document.body };
}

afterEach(async () => {
	if (component) await unmount(component);
	component = undefined;
	document.body.innerHTML = '';
});

describe('<T>', () => {
	it('escapes plain params', async () => {
		const { initial, body } = await render('welcome', { name: PAYLOAD });
		expect(initial).not.toContain('<img');
		expect(body.querySelector('img')).toBeNull();
		expect(body.textContent).toBe(`Hello ${PAYLOAD}`);
	});

	it('shows special characters as they are', async () => {
		const { body } = await render('welcome', { name: `O'Brien & "Co" &lt;` });
		expect(body.textContent).toBe(`Hello O'Brien & "Co" &lt;`);
	});

	it('escapes plain params inside elements', async () => {
		const { initial, body } = await render('bold', { name: PAYLOAD, b: { element: 'strong' } });
		expect(initial).not.toContain('<img');
		expect(body.querySelector('img')).toBeNull();
		expect(body.querySelector('strong')!.textContent).toBe(PAYLOAD);
	});

	it('escapes element attribute values', async () => {
		const title = `"><img src=x onerror='alert(1)'>`;
		const { initial, body } = await render('bold', {
			name: 'John',
			b: { element: 'a', props: { href: '/?a=1&b=2', title, hidden: true, tabindex: 1 } }
		});
		expect(initial).not.toContain('"><img');
		expect(body.querySelector('img')).toBeNull();

		const a = body.querySelector('a')!;
		expect(a.getAttribute('title')).toBe(title);
		expect(a.getAttribute('href')).toBe('/?a=1&b=2');
		expect(a.getAttribute('tabindex')).toBe('1');
		expect(a.hasAttribute('hidden')).toBe(true);
		expect(a.textContent).toBe('John');
	});

	it('escapes plain params inside components rendering children as HTML', async () => {
		const { initial, body } = await render('bold', { name: PAYLOAD, b: { component: TestLink } });
		expect(initial).not.toContain('<img');
		expect(body.querySelector('img')).toBeNull();
		expect(body.querySelector('a.test-link')!.textContent).toBe(PAYLOAD);
	});

	it('keeps numbers for ICU formatting', async () => {
		const { body } = await render('users', { count: 1 });
		expect(body.textContent).toBe('1 user');
	});
});
