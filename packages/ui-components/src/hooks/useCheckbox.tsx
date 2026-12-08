/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React, { useState } from 'react';

import { useElementEventListener } from './useElementEventListener';
import { getKeyboardPreset, useKeyboard } from './useKeyboard';

type UseCheckboxArgs = {
	ref: React.RefObject<HTMLElement | null>;
	value?: boolean;
	defaultChecked?: boolean;
	disabled?: boolean;
	onClick?: (event: Event) => void;
	onChange?: (newValue: boolean) => void;
};

function useCheckbox({
	ref,
	value,
	defaultChecked,
	disabled,
	onClick,
	onChange
}: UseCheckboxArgs): boolean {
	const [internalChecked, setInternalChecked] = useState<boolean>(defaultChecked || false);
	const checked = value ?? internalChecked;

	const uncontrolledMode = value === undefined;

	const handleClick = (ev: Event) => {
		if (!disabled) {
			if (uncontrolledMode) {
				const nextChecked = !checked;
				setInternalChecked(nextChecked);
				onChange?.(nextChecked);
			}
			if (onClick) {
				onClick(ev);
			}
		}
	};

	const keyEvents = getKeyboardPreset('button', handleClick);
	useKeyboard(ref, keyEvents);
	useElementEventListener(ref, 'click', handleClick);

	return checked;
}

export { useCheckbox };
export type { UseCheckboxArgs };
