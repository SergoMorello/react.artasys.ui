import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { Spinner } from '../Spinner/Spinner';
import type { TFileData } from '../File/File';
import styles from './style.module.scss';

export type TImageData = TFileData & {
	id?: string | number;
	setWait: (status: boolean) => void;
	setId: (id: string | number) => void;
};

export interface UploadImagesItemProps extends TFileData {
	onChange?: (data: TImageData) => void;
	onId?: (id: string | number) => void;
	onRemove?: () => void;
	onClick?: (data: TImageData) => void;
	id?: string | number;
	src?: string;
}

/** @deprecated Use UploadImagesItemProps. */
export type IImage = UploadImagesItemProps;

export const UploadImagesItem = ({ onChange, onClick, onId, onRemove, ...props }: UploadImagesItemProps) => {
	const { base64, src } = props;
	const [wait, setWait] = useState(true);
	const confirmRemove = useRef(false);
	const currentId = useRef<string | number | undefined>(undefined);

	const setId = (id: string | number) => {
		currentId.current = id;
		onId?.(id);
	};

	const imageData = (): TImageData => ({ ...props, setWait, setId, id: currentId.current });

	// The first press arms the remove button (it turns red while focused), the second removes
	const handleRemove = (event: MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		if (confirmRemove.current) {
			confirmRemove.current = false;
			event.currentTarget.blur();
			onRemove?.();
			return;
		}
		confirmRemove.current = true;
	};

	useEffect(() => {
		if (!src) onChange?.(imageData());
	}, []);

	const interactive = typeof onClick === 'function';

	return <span className={styles.image}
		role={interactive ? 'button' : undefined}
		tabIndex={interactive ? 0 : undefined}
		onClick={() => onClick?.(imageData())}
		onKeyDown={(event: KeyboardEvent<HTMLSpanElement>) => {
			if (!interactive || event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
			event.preventDefault();
			onClick(imageData());
		}}>
		<button type="button" className={styles.close} aria-label="Удалить изображение"
			onClick={handleRemove} onBlur={() => { confirmRemove.current = false; }} />
		<img src={src ?? base64?.toString()} alt={props.name ?? ''} onLoad={() => setWait(false)} />
		{wait && <span className={styles.wait}>
			<Spinner />
		</span>}
	</span>;
};
