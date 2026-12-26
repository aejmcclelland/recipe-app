import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getRecipeImageSrc } from '../../utils/recipeImage';

test('recipes with the old placeholder path or no image use the bundled image', () => {
	for (const image of ['/default-recipe.jpg', '', null, undefined]) {
		assert.equal(getRecipeImageSrc(image), '/images/recipes/default-recipe.jpg');
	}
});

test('saved recipe image URLs are preserved', () => {
	const uploadedImage = 'https://res.cloudinary.com/example/image/upload/recipes/pasta.jpg';
	assert.equal(getRecipeImageSrc(uploadedImage), uploadedImage);
});

test('BBC Good Food images retain their resize query', () => {
	const url = 'https://images.production.immediate.co.uk/volatile/sites/30/2023/10/Honey-roasted-carrots-and-parsnips-08ca019.jpg?resize=900%2C471';
	assert.equal(getRecipeImageSrc(url), url);
});

test('unsupported or malformed image sources use the bundled fallback', () => {
	for (const src of ['https://unknown.example/meal.jpg', 'not a URL', '//unknown.example/a.jpg',
		'https://images.production.immediate.co.uk/other/a.jpg']) {
		assert.equal(getRecipeImageSrc(src), '/images/recipes/default-recipe.jpg');
	}
});
