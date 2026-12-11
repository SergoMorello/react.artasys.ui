import type { MutableRefObject, ReactNode } from 'react';

export type ConfirmationSubmit<T> = {
	/** What was passed to `show(data)`. */
	data: T;
	/** Value of the text field (`enableTextInput`). */
	text: string;
	/** Value of the date field (`enableDateTimeInput`), if one was picked. */
	dateTime?: Date;
	hide: () => void;
	setWait: (wait: boolean) => void;
};

export interface ConfirmationData<T = any> {
	/** Header of the dialog, also its accessible name. */
	message?: string;
	description?: ReactNode;
	image?: string | null;
	imageThumbhash?: string | null;
	enableImageCircle?: boolean;
	enableTextInput?: boolean;
	textInputMultiline?: boolean;
	textInputPassword?: boolean;
	/** The submit button stays disabled while the text field is empty. */
	textRequire?: boolean;
	titleTextInput?: string;
	enableDateTimeInput?: boolean;
	titleDateTimeInput?: string;
	titleSubmit?: string;
	titleCancel?: string;
	danger?: boolean;
	/** Options that depend on the data passed to `show(data)`; merged over the static ones. */
	config?: (data: T) => ConfirmationData<T>;
	/** Custom content in place of the image, description and fields. */
	render?: (data: T) => ReactNode;
}

export interface ConfirmationProps<T = any> extends ConfirmationData<T> {
	/**
	 * Return `true` to keep the dialog open with a spinner until you call `hide()`.
	 * Return a promise to keep it open until the promise settles: it closes on success
	 * and stays open on failure.
	 */
	onSubmit: (options: ConfirmationSubmit<T>) => void | boolean | PromiseLike<unknown>;
	/** Called on the cancel button, Escape, a click on the background or a swipe down. */
	onCancel?: (data: T) => void;
}

export interface ConfirmationProviderProps {
	children?: ReactNode;
	theme?: 'light' | 'dark';
	/** Bottom sheet on narrow screens. Default: true */
	bottomSheet?: boolean;
}

export type ConfirmationModalProps = Omit<ConfirmationProviderProps, 'children'>;

export type ConfirmationSource = MutableRefObject<ConfirmationProps>;

export type ConfirmationState = { source: ConfirmationSource; data: unknown };
