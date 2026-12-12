import Modal from 'react-hoc-modal';

/**
 * Modal from react-hoc-modal as is: `Modal.withModal`, `Modal.useModal`, `Modal.show/hide`,
 * `Modal.Footer`, `Modal.Config`, `Modal.ContentScroll`, `Modal.PopupItem` and `<Modal>`.
 * The same object, so modals made with it and with react-hoc-modal share one provider.
 */
export { Modal };

export {
	withModal,
	useModal,
	ModalProvider,
	ModalConfig,
	ModalFooter,
	ModalContentScroll,
	ModalPopupItem,
} from 'react-hoc-modal';

export type {
	TConfig as ModalOptions,
	ModalProps,
	TModal,
	TUseModalControl,
	TModalConfigAction,
	TPropsRender,
	TConfigComponent,
	TProvider as ModalProviderProps,
	TShowEvent,
	WithModalComponent,
	FooterProps as ModalFooterProps,
	ContentScrollProps as ModalContentScrollProps,
	PopupItemProps as ModalPopupItemProps,
} from 'react-hoc-modal';
