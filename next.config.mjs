import { recipeImageSources } from './utils/recipeImageSources.mjs';
import 'dotenv/config';
/** @type {import('next').NextConfig} */
const nextConfig = {
	experimental: {
		serverActions: {
			bodySizeLimit: '10mb',
		},
	},
	reactStrictMode: true,
	images: {
		remotePatterns: recipeImageSources.map(({ hostname, pathPrefix, port }) => ({
			protocol: 'https',
			hostname,
			port,
			pathname: pathPrefix + '**',
		})),
	},
	async redirects() {
		return [
			{
				source: '/recipes/privacy-policy',
				destination: '/privacy-policy',
				permanent: true,
			},
		];
	},
};

export default nextConfig;
