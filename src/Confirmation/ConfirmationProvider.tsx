import { useContext } from 'react';
import { ConfirmationModal } from './ConfirmationModal';
import { ProviderContext } from '../Provider/ProviderContext';
import type { ConfirmationProviderProps } from './types';

/**
 * Renders the dialog used by `useConfirmation` inside `Modal.Provider` from react-hoc-modal.
 * Not needed inside `Provider`, which already renders it: there only `children` are rendered,
 * pass the options through `Provider`'s `confirmation` instead.
 */
export const ConfirmationProvider = ({ children, ...options }: ConfirmationProviderProps) => {
	const { confirmation } = useContext(ProviderContext);

	return <>
		{children}
		{!confirmation && <ConfirmationModal {...options}/>}
	</>;
};
