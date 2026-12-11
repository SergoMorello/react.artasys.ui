import { useCallback, useRef } from 'react';
import { ConfirmationModal } from './ConfirmationModal';
import type { ConfirmationProps, ConfirmationSource } from './types';

let activeSource: ConfirmationSource | null = null;

/**
 * Describes a confirmation dialog; open it with `show(data)`.
 * The latest `onSubmit` / `onCancel` are always called, no dependency list needed.
 */
export const useConfirmation = <T = any>(props: ConfirmationProps<T>) => {
	const source = useRef(props) as unknown as ConfirmationSource;
	source.current = props as ConfirmationProps;

	const show = useCallback((data?: T) => {
		activeSource = source;
		ConfirmationModal.setState({ source, data });
		ConfirmationModal.show();
	}, []);

	const hide = useCallback(() => {
		if (activeSource === source) ConfirmationModal.hide();
	}, []);

	return { show, hide };
};

