import Modal from 'react-hoc-modal';
import { ConfirmationContent } from './ConfirmationContent';
import type { ConfirmationModalProps, ConfirmationState } from './types';
import styles from './style.module.scss';

export const ConfirmationModal = Modal.withModal<ConfirmationModalProps, ConfirmationState>(ConfirmationContent, {
	name: 'arta-ui-confirmation',
	hideCloseButton: true,
	effect: 'fade-up',
	bottomSheet: true,
	className: styles.modal,
});
