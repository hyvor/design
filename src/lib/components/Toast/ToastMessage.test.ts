import { mount, tick, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { uploadFile, closeFileUploader } from '../FileUploader/file-uploader.js';
import FileUploaderProvider from '../FileUploader/FileUploaderProvider.svelte';
import TestMessage from './TestMessage.test.svelte';
import toast, { toastStore, type ToastMessageType } from './toast.js';
import ToastProvider from './ToastProvider.svelte';

const PAYLOAD = '<img src=x onerror=alert(1)>';

// not supported by jsdom
Element.prototype.getAnimations = () => [];
Element.prototype.animate = () =>
	({ cancel: () => {}, finished: Promise.resolve() }) as unknown as Animation;

let mounted: Record<string, any>[] = [];

async function showToast(message: ToastMessageType) {
	mounted.push(mount(ToastProvider, { target: document.body }));
	toast.error(message);
	await tick();
	return document.querySelector('.message-wrap')!;
}

afterEach(async () => {
	for (const component of mounted) await unmount(component);
	mounted = [];
	toastStore.set([]);
	document.body.innerHTML = '';
	vi.unstubAllGlobals();
});

describe('ToastMessage', () => {
	it('renders string messages as text', async () => {
		const el = await showToast(PAYLOAD);
		expect(el.querySelector('img')).toBeNull();
		expect(el.textContent!.trim()).toBe(PAYLOAD);
	});

	it('renders null messages as empty', async () => {
		const el = await showToast(null);
		expect(el.textContent!.trim()).toBe('');
	});

	it('renders component messages', async () => {
		const el = await showToast(TestMessage);
		expect(el.querySelector('strong')!.textContent).toBe('error');
	});
});

describe('FileUploader', () => {
	it('does not render HTML from the Content-Type of a pasted URL', async () => {
		const type = `text/plain;a="${PAYLOAD}"`;
		const fetchMock = vi.fn(async () => ({ blob: async () => ({ type, size: 1 }) }));
		vi.stubGlobal('fetch', fetchMock);

		mounted.push(mount(ToastProvider, { target: document.body }));
		mounted.push(mount(FileUploaderProvider, { target: document.body }));
		uploadFile({ type: 'image', uploader: async () => ({ url: '' }) });
		await tick();

		const event = new Event('paste', { bubbles: true });
		Object.assign(event, {
			clipboardData: { getData: () => 'https://example.com/file', items: [] }
		});
		document.body.dispatchEvent(event);

		await vi.waitFor(() => expect(document.querySelector('.message-wrap')).not.toBeNull());
		expect(fetchMock).toHaveBeenCalledWith('https://example.com/file');

		const el = document.querySelector('.message-wrap')!;
		expect(el.querySelector('img')).toBeNull();
		expect(el.textContent).toContain(type);

		closeFileUploader();
	});
});
