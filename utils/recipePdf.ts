import { jsPDF } from 'jspdf';

interface RecipePdfContent {
	title: string;
	ingredients: string[];
	steps: string[];
}

const FRACTIONS: Record<string, string> = {
	'⅛': '1/8', '¼': '1/4', '⅓': '1/3', '⅜': '3/8', '½': '1/2',
	'⅝': '5/8', '⅔': '2/3', '¾': '3/4', '⅞': '7/8',
};

// The built-in PDF font cannot render every cooking-fraction glyph.
function pdfText(text: string): string {
	return text.replace(/(\d)?([⅛¼⅓⅜½⅝⅔¾⅞])/g, (_match, whole: string | undefined, fraction: string) =>
		`${whole ? `${whole} ` : ''}${FRACTIONS[fraction]}`,
	);
}

export function createRecipePdf({ title, ingredients, steps }: RecipePdfContent): jsPDF {
	const doc = new jsPDF();
	const margin = 15;
	const width = doc.internal.pageSize.getWidth() - margin * 2;
	const bottom = doc.internal.pageSize.getHeight() - margin;
	let y = margin;

	function write(text: string, fontSize = 11, gap = 3) {
		doc.setFontSize(fontSize);
		const lineHeight = fontSize * 0.3528 * 1.3;
		const lines: string[] = doc.splitTextToSize(pdfText(text), width);
		for (const line of lines) {
			if (y + lineHeight > bottom) {
				doc.addPage();
				y = margin;
			}
			doc.text(line, margin, y + lineHeight);
			y += lineHeight;
		}
		y += gap;
	}

	write(title, 18, 6);
	write('Ingredients', 13);
	if (ingredients.length === 0) write('No ingredients provided.');
	for (const ingredient of ingredients) write(`- ${ingredient}`);
	y += 3;
	write('Method', 13);
	if (steps.length === 0) write('No steps provided.');
	steps.forEach((step, index) => write(`${index + 1}. ${step}`));
	return doc;
}
