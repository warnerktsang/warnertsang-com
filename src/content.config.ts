import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';

const projects = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		status: z.enum(['live', 'building', 'paused', 'archived']),
		tags: z.array(z.string()).default([]),
		liveUrl: z.string().url(),
		repoUrl: z.string().url(),
	}),
});

const gameDetails = z.object({
	title: z.string(),
	description: z.string(),
	genre: z.string(),
	players: z.string(),
	category: z.enum(['quick', 'adventure', 'multiplayer', 'strategy']),
	artwork: z.string().startsWith('/games/'),
	order: z.number().int(),
});

const games = defineCollection({
	loader: file('./src/data/games.json'),
	schema: z.discriminatedUnion('status', [
		gameDetails.extend({ status: z.literal('live'), liveUrl: z.string().url() }),
		gameDetails.extend({ status: z.literal('building'), liveUrl: z.string().url().optional() }),
	]),
});

export const collections = { projects, games };
