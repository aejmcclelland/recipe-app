import { formatQuantity } from './formatQuantity';
import { pluraliseUnit } from './pluraliseUnit';

interface ExportIngredient {
	ingredient?: { name?: string };
	quantity?: number | string;
	unit?: string;
	customUnit?: string;
}

interface ExportRecipe {
	name?: string;
	ingredients?: ExportIngredient[];
	steps?: unknown;
	method?: unknown;
	methods?: unknown;
	instructions?: unknown;
	directions?: unknown;
}

function normaliseSteps(value: unknown): string[] {
	if (typeof value === 'string') {
		return value.split(/\r?\n/).map(step => step.replace(/\s+/g, ' ').trim()).filter(Boolean);
	}
	return Array.isArray(value) ? value.flatMap(normaliseSteps) : [];
}

export function getRecipeExportContent(recipe: ExportRecipe) {
	return {
		title: recipe.name || 'Recipe',
		ingredients: (recipe.ingredients ?? []).map(item => {
			const name = item.ingredient?.name ?? 'Unknown Ingredient';
			const unit = item.unit === 'other' ? item.customUnit : item.unit;
			if (item.quantity == null || (item.quantity === 1 && unit === 'unit')) return name;
			return [formatQuantity(item.quantity), pluraliseUnit(unit, item.quantity), name].filter(Boolean).join(' ');
		}),
		steps: [recipe.steps, recipe.method, recipe.methods, recipe.instructions, recipe.directions].flatMap(normaliseSteps),
	};
}
