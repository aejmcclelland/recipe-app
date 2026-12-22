import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRecipeExportContent } from '../../utils/recipeExport';
import { createRecipePdf } from '../../utils/recipePdf';

test('export content retains quantities, custom units, legacy ingredients and all displayed method fields', () => {
	assert.deepEqual(getRecipeExportContent({
		name: 'Family pasta',
		ingredients: [
			{ quantity: 200, unit: 'g', ingredient: { name: 'pasta' } },
			{ quantity: 1.5, unit: 'tablespoon', ingredient: { name: 'olive oil' } },
			{ quantity: 1, unit: 'unit', ingredient: { name: 'A handful of basil' } },
			{ quantity: 2, ingredient: { name: 'garlic cloves' } },
			{ quantity: 0.5, unit: 'other', customUnit: 'cup', ingredient: { name: 'parmesan' } },
		],
		steps: [' Boil   pasta. '], method: 'Add sauce.\n Serve warm. ',
		instructions: ['Enjoy.'],
	}), {
		title: 'Family pasta',
		ingredients: ['200 g pasta', '1½ tablespoons olive oil', 'A handful of basil', '2 garlic cloves', '½ cup parmesan'],
		steps: ['Boil pasta.', 'Add sauce.', 'Serve warm.', 'Enjoy.'],
	});
});

test('PDF wraps long recipes onto additional pages and retains their final method text', () => {
	const steps = Array.from({ length: 60 }, (_, index) => `Step ${index + 1}: Stir the ingredients gently and continue cooking until the sauce has thickened and the vegetables are tender.`);
	steps.push('Final instruction: serve at the table.');
	const doc = createRecipePdf({ title: 'A long family recipe', ingredients: ['1½ tablespoons olive oil', '⅓ cup flour'], steps });
	assert.ok(doc.getNumberOfPages() > 1);
	const output = doc.output();
	assert.ok(output.startsWith('%PDF-'));
	assert.ok(output.includes('1 1/2 tablespoons olive oil'));
	assert.ok(output.includes('1/3 cup flour'));
	assert.ok(output.includes('Final instruction: serve at the table.'));
});
