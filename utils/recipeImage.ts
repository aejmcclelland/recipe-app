import { recipeImageSources } from './recipeImageSources.mjs';

export const DEFAULT_RECIPE_IMAGE = '/images/recipes/default-recipe.jpg';

export function getRecipeImageSrc(image?: string | null): string {
	if (!image || image === '/default-recipe.jpg') return DEFAULT_RECIPE_IMAGE;
	if (image.startsWith('/images/') && !image.includes('\\')) return image;

	let url: URL;
	try {
		url = new URL(image);
	} catch {
		return DEFAULT_RECIPE_IMAGE;
	}
	if (url.protocol !== 'https:' || url.username || url.password) return DEFAULT_RECIPE_IMAGE;

	const allowed = recipeImageSources.some(({ hostname, pathPrefix, port }) =>
		url.hostname === hostname && url.pathname.startsWith(pathPrefix) && (port === undefined || url.port === port)
	);
	return allowed ? url.href : DEFAULT_RECIPE_IMAGE;
}
