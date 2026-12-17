import { useContext } from 'react';
import { ImageViewerModal } from './ImageViewerModal';
import { ProviderContext } from '../Provider/ProviderContext';
import type { ImageViewerProviderProps } from './types';

/**
 * Renders the viewer used by `showImageViewer` inside `Modal.Provider` from react-hoc-modal.
 * Not needed inside `Provider`, which already renders it: there only `children` are rendered.
 */
export const ImageViewerProvider = ({ children }: ImageViewerProviderProps) => {
	const { confirmation } = useContext(ProviderContext);

	return <>
		{children}
		{!confirmation && <ImageViewerModal/>}
	</>;
};
