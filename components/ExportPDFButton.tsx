'use client';

import { createRecipePdf } from '@/utils/recipePdf';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import { Button } from '@mui/material';
import React from 'react';
import FloatingIconButton from './FloatingIconButton';

interface ExportPDFButtonProps {
	title: string;
	ingredients: string[];
	steps: string[];
	icon?: React.ReactNode;
	appearance?: 'default' | 'detail';
}

export default function ExportPDFButton({
	title,
	ingredients,
	steps,
	icon = <PictureAsPdfOutlinedIcon />,
	appearance = 'default',
}: Readonly<ExportPDFButtonProps>) {
	const handleExport = () => {
		const doc = createRecipePdf({ title, ingredients, steps });
		const filename = title.trim().replace(/[\s/\\:*?"<>|]+/g, '_') || 'Recipe';
		doc.save(`${filename}.pdf`);
	};

	if (appearance === 'detail') {
		return (
			<FloatingIconButton
				onClick={handleExport}
				icon={icon}
				tooltip='Export PDF'
				appearance='detail'
				actionKind='navigation'
			/>
		);
	}

	return (
		<Button variant='outlined' onClick={handleExport} startIcon={icon}>
			Export PDF
		</Button>
	);
}
