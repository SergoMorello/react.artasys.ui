import { ConfirmationModal } from './ConfirmationModal';
import type { ConfirmationProviderProps } from './types';

/**
 * Renders the dialog used by `useConfirmation`. Put it once inside `Modal.Provider` from react-hoc-modal.
 */
export const ConfirmationProvider = ({ children, ...options }: ConfirmationProviderProps) => <>
	{children}
	<ConfirmationModal {...options}/>
</>;
