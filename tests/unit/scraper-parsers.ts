import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { afterEach, mock, test } from 'node:test';
import * as cheerio from 'cheerio';
import { scrapeBBC } from '../../library/scrapers/bbcGoodFood';
import { scrapeBBCFood } from '../../library/scrapers/bbcFood';
import { scrapeJamieOliver } from '../../library/scrapers/jamieOliver';

const require = createRequire(import.meta.url);
afterEach(() => mock.restoreAll());

function respondWith(html: string) {
	mock.method(globalThis, 'fetch', async () => new Response(html));
}

test('BBC Good Food extracts real markup, entities, grouped selectors and image attributes', async () => {
	respondWith(`<h1>Tomato &amp; basil pasta</h1>
		<meta property="og:image" content="https://images.example.test/pasta.jpg">
		<div class="recipe__ingredients"><ul><li>200g <strong>pasta</strong></li><li>2 tbsp olive oil</li></ul></div>
		<div class="editor-content"><ol><li>Boil the pasta.</li><li>Stir in the sauce.</li></ol></div>`);
	assert.deepEqual(await scrapeBBC('https://www.bbcgoodfood.com/recipes/test'), {
		title: 'Tomato & basil pasta', image: 'https://images.example.test/pasta.jpg',
		ingredients: ['200g pasta', '2 tbsp olive oil'],
		steps: ['Boil the pasta.', 'Stir in the sauce.'],
		sourceUrl: 'https://www.bbcgoodfood.com/recipes/test',
	});
});

test('BBC Good Food keeps fallback extraction and tolerates omitted list end tags', async () => {
	respondWith(`<img class="recipe-media__image" src="https://images.example.test/soup.jpg">
		<ul><li class="ingredients-list__item">1 onion<li class="ingredients-list__item">500ml stock</ul>
		<div class="editor-content"><p>Cook the onion gently before adding stock and simmering until soft.</p></div>`);
	const recipe = await scrapeBBC('https://www.bbcgoodfood.com/recipes/soup');
	assert.equal(recipe.title, 'Untitled Recipe');
	assert.equal(recipe.image, 'https://images.example.test/soup.jpg');
	assert.deepEqual(recipe.ingredients, ['1 onion', '500ml stock']);
	assert.deepEqual(recipe.steps, ['Cook the onion gently before adding stock and simmering until soft.']);
});

test('BBC Food extracts nested text, metadata and preparation quantities', async () => {
	respondWith(`<h1>Family soup</h1><h1>Other heading</h1>
		<img data-testid="hero-image" src="https://images.example.test/soup.jpg">
		<ul class="ssrcss-1ynsflq-UnorderedList"><li> 2 <span>carrots</span> </li><li>500ml stock</li></ul>
		<section data-testid="recipe-method"><ol><li> Chop   the carrots. </li><li>Simmer gently.</li></ol></section>
		<div class="ssrcss-fzx4as-Wrapper e85aajs0">
			<div><dt>Prepare</dt><dd>15 m</dd></div><div><dt>Cook</dt><dd>1 h 20 m</dd></div><div><dt>Serves</dt><dd>4 people</dd></div>
		</div>`);
	assert.deepEqual(await scrapeBBCFood('https://www.bbc.co.uk/food/recipes/soup'), {
		title: 'Family soup', image: 'https://images.example.test/soup.jpg',
		ingredients: ['2 carrots', '500ml stock'], steps: ['Chop the carrots.', 'Simmer gently.'],
		prepTime: 15, cookTime: 80, serves: 4,
		sourceUrl: 'https://www.bbc.co.uk/food/recipes/soup',
	});
});

test('Jamie Oliver retains compound selectors, shop filtering and the fallback image', async () => {
	respondWith(`<h1>Garlic &amp; tomato pasta</h1>
		<div class="ingredients-rich-text"><p class="type-body">200g pasta</p><p class="type-body">Shop ingredients</p><p class="type-body">2 garlic cloves</p></div>
		<div class="rich-text"><ol><li>Boil the pasta.</li><li>Add the garlic.</li></ol></div>`);
	assert.deepEqual(await scrapeJamieOliver('https://www.jamieoliver.com/recipes/pasta'), {
		title: 'Garlic & tomato pasta', ingredients: ['200g pasta', '2 garlic cloves'],
		steps: ['Boil the pasta.', 'Add the garlic.'],
		sourceUrl: 'https://www.jamieoliver.com/recipes/pasta',
		image: 'https://res.cloudinary.com/dqeszgo28/image/upload/v1728739432/300_bebabf.png',
	});
});

test('fetch failures still reject instead of returning a successful import', async () => {
	mock.method(globalThis, 'fetch', async () => { throw new Error('Fixture connection failed'); });
	for (const scrape of [scrapeBBC, scrapeBBCFood, scrapeJamieOliver]) {
		await assert.rejects(() => scrape('https://example.test/recipe'), /Fixture connection failed/);
	}
});

test('malformed Unicode does not crash HTML parsing or lose surrounding recipe text', () => {
	const $ = cheerio.load('<p>Before\udc00\udc00After</p>');
	assert.ok($('p').text().startsWith('Before'));
	assert.ok($('p').text().endsWith('After'));
});

test('deeply nested HTML can be selected and converted to text without a stack overflow', () => {
	const depth = 12000;
	const $ = cheerio.load(`<main>${'<div>'.repeat(depth)}Recipe method${'</div>'.repeat(depth)}</main>`);
	assert.equal($('main').text(), 'Recipe method');
	assert.equal($('main').find('div').length, depth);
});

test('the selector parser and serializer handle deep nesting and escape structural delimiters', () => {
	const cheerioRequire = createRequire(require.resolve('cheerio/package.json'));
	const selectorRequire = createRequire(cheerioRequire.resolve('cheerio-select'));
	const cssWhat = selectorRequire('css-what') as {
		parse(selector: string): unknown;
		stringify(selector: unknown): string;
	};
	const selector = ':not('.repeat(10000) + 'p' + ')'.repeat(10000);
	assert.equal(cssWhat.stringify(cssWhat.parse(selector)), selector);
	const escaped = cssWhat.stringify(cssWhat.parse(String.raw`.scope\{\} body`));
	assert.ok(escaped.includes(String.raw`\{`));
	assert.ok(escaped.includes(String.raw`\}`));
});

test('legacy selector adapters work through both ESM and CommonJS Cheerio entry points', () => {
	const commonjs = require('cheerio') as typeof cheerio;
	for (const load of [cheerio.load, commonjs.load]) {
		const $ = load('<ul class="ingredients"><li>garlic</li><li>olive oil</li></ul>');
		assert.equal($('li:eq(1)').text(), 'olive oil');
		assert.equal($('ul:has(li):contains(garlic)').length, 1);
		assert.equal($('li').filter(':not(:first)').text(), 'olive oil');
		assert.equal($('ul').clone().find('li').length, 2);
		assert.match($.html(), /class="ingredients"/);
	}
});
