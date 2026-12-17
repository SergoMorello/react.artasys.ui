import Modal from 'react-hoc-modal';
import { ImageViewerContent } from './ImageViewerContent';
import type { ImageViewerData } from './types';

export const ImageViewerModal = Modal.withModal<{}, ImageViewerData>(ImageViewerContent, {
	name: 'arta-ui-image-viewer',
	title: 'Просмотр фото',
	hideCloseButton: true,
	effect: 'fade-up',
	render: ({ children }) => <>{children}</>,
	dialogStyle: {
		width: '100vw',
		height: '100dvh',
		maxWidth: 'none',
		maxHeight: 'none',
		background: 'transparent',
	},
});

/** Opens the pictures on the whole screen at `index`; the viewer is rendered by `Provider` or `ImageViewerProvider`. */
export const showImageViewer = (data: ImageViewerData) => {
	ImageViewerModal.setState(data);
	ImageViewerModal.show();
};

/** Closes the viewer, e.g. when the app goes to another page. */
export const hideImageViewer = () => ImageViewerModal.hide();
