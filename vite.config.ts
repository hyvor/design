import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
	plugins: [sveltekit()],

	server: {
		host: true,
		port: 36333
	},

	// use the client build of svelte in tests
	resolve: mode === 'test' ? { conditions: ['browser'] } : undefined,

	test: {
		environment: 'jsdom',
		include: ['src/**/*.test.ts']
	}
}));
