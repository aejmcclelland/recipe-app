'use client';

import React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import FloatingIconButton from './FloatingIconButton';

interface PrintButtonProps {
	icon?: React.ReactNode;
	appearance?: 'default' | 'detail';
}

export default function PrintButton({ icon = <PrintOutlinedIcon />, appearance = 'default' }: PrintButtonProps) {
	const handlePrint = () => window.print();

	if (appearance === 'detail') {
		return <FloatingIconButton onClick={handlePrint} icon={icon} tooltip='Print'
			appearance='detail' actionKind='navigation' />;
	}

	return <Tooltip title='Print'><IconButton aria-label='Print' onClick={handlePrint}>{icon}</IconButton></Tooltip>;
}
