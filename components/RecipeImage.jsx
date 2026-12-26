'use client';

import Image from 'next/image';
import { useState } from 'react';
import { DEFAULT_RECIPE_IMAGE, getRecipeImageSrc } from '@/utils/recipeImage';

export default function RecipeImage({ src, alt, ...props }) {
	const source = getRecipeImageSrc(src);
	const [failedSource, setFailedSource] = useState(null);
	const displayed = failedSource === source ? DEFAULT_RECIPE_IMAGE : source;

	return <Image {...props} alt={alt} src={displayed}
		onError={displayed === DEFAULT_RECIPE_IMAGE ? undefined : () => setFailedSource(source)} />;
}
