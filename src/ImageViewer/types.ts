import type { ReactNode } from 'react';

export interface ImageViewerImage {
	src: string;
	/** Text alternative; the caption or the title stands in without it. */
	alt?: string;
	/** Shown above the picture when the viewer has no common `title`, e.g. the name of a certificate. */
	caption?: string | null;
}

export interface ImageViewerData {
	images: ImageViewerImage[];
	/** The picture to open on. Default: 0 */
	index?: number;
	/** A caption for all the pictures, e.g. the name of a product or an album. */
	title?: string;
}

export interface ImageViewerProviderProps {
	children?: ReactNode;
}
