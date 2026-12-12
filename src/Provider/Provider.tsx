import type { ReactNode } from 'react';
import Modal from 'react-hoc-modal';
import { ProviderContext } from './ProviderContext';
import { ConfirmationModal } from '../Confirmation/ConfirmationModal';
import type { ConfirmationModalProps } from '../Confirmation/types';
import type { UIComponent } from '../ui-types';

export interface ProviderProps extends UIComponent {
	children: ReactNode;
	/** Render modals into a `<div>` after `children` instead of a container at the end of `<body>`. Default: false */
	SPA?: boolean;
	/** Options of the `useConfirmation` dialog: `theme`, `bottomSheet` */
	confirmation?: ConfirmationModalProps;
}

const value = { confirmation: true };

/**
 * Wraps the app once: includes `Modal.Provider` from react-hoc-modal and the `useConfirmation` dialog,
 * so `Modal`, modals made with `withModal` and `useConfirmation` work without separate providers.
 */
export const Provider = ({ children, SPA, confirmation }: ProviderProps) => (
	<ProviderContext.Provider value={value}>
		<Modal.Provider SPA={SPA}>
			{children}
			<ConfirmationModal {...confirmation}/>
		</Modal.Provider>
	</ProviderContext.Provider>
);
