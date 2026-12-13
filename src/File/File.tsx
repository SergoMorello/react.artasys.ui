import { useEffect, useRef, type HTMLAttributes, type KeyboardEvent, type MouseEvent } from 'react';
import type { UIComponent } from '../ui-types';

export type TFileMime = 'image/png' | 'image/jpg' | 'image/jpeg' | 'image/gif';

export type TFileData = {
	name: string;
	type: TFileMime;
	size: number;
	mime: TFileMime;
	/** Base64 without the `data:` prefix. */
	data: string;
	/** The whole data URL. */
	base64?: string | null | ArrayBuffer;
	/** The picked file itself, for uploads that send it as is (multipart, chunks). */
	file: globalThis.File;
};

export interface FileProps extends UIComponent<Omit<HTMLAttributes<HTMLDivElement>, 'onChange'>> {
	/** Called once per picked file, after it has been read. */
	onChange?: (data: TFileData) => void;
	multiple?: boolean;
	accept?: TFileMime[];
	disabled?: boolean;
}

/** @deprecated Use FileProps. */
export type TFile = FileProps;

const readFile = (file: globalThis.File) => new Promise<TFileData>((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const result = reader.result;
		const [prefix = '', data = ''] = result?.toString().split(';base64,') ?? [];
		resolve({
			name: file.name,
			type: file.type as TFileMime,
			size: file.size,
			mime: prefix.replace('data:', '') as TFileMime,
			data,
			base64: result,
			file,
		});
	};
	reader.onerror = () => reject(reader.error);
	reader.readAsDataURL(file);
});

/** Opens the file dialog on click (or Enter / Space) and reads the picked files as base64. */
export const File = ({ onChange, children, multiple, accept, disabled, brand: _brand, onClick, onKeyDown, ...props }: FileProps) => {
	const selector = useRef<HTMLInputElement | null>(null);
	const latestOnChange = useRef(onChange);
	latestOnChange.current = onChange;

	useEffect(() => {
		const input = document.createElement('input');
		input.type = 'file';
		input.onchange = () => {
			const files = Array.from(input.files ?? []);
			input.value = '';
			files.forEach(file => readFile(file).then(data => latestOnChange.current?.(data), () => {}));
		};
		selector.current = input;
		return () => {
			input.onchange = null;
			selector.current = null;
		};
	}, []);

	useEffect(() => {
		const input = selector.current;
		if (!input) return;
		input.accept = accept?.join(',') ?? '';
		input.multiple = Boolean(multiple);
	}, [accept?.join(','), multiple]);

	const openDialog = () => {
		if (!disabled) selector.current?.click();
	};

	return <div role="button" tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined} {...props}
		onClick={(event: MouseEvent<HTMLDivElement>) => {
			onClick?.(event);
			if (event.defaultPrevented) return;
			event.preventDefault();
			openDialog();
		}}
		onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
			onKeyDown?.(event);
			if (event.defaultPrevented || (event.key !== 'Enter' && event.key !== ' ')) return;
			event.preventDefault();
			openDialog();
		}}>
		{children}
	</div>;
};
