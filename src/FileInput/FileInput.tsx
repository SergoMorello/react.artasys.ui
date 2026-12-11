import { forwardRef, type ChangeEvent, type ReactNode } from 'react';
import { Element, type ElementProps } from '../Form/Element/Element';
import { cx } from '../helpers';
import type { UIComponent } from '../ui-types';
import styles from './style.module.scss';

export interface FileInputProps extends UIComponent<ElementProps<HTMLInputElement>> {
	onChangeFiles?: (files: FileList | null) => void;
	accept?: string;
	multiple?: boolean;
	children?: ReactNode;
	wait?: boolean;
	className?: string;
	icon?: boolean;
}

/** @deprecated Use FileInputProps. */
export type IFileInput = FileInputProps;

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(({
	onChange, onChangeFiles, accept, multiple, wait, children, className, icon, brand: _brand, ...props
}, ref) => {
	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		onChange?.(event);
		onChangeFiles?.(event.target.files);
	};

	return <Element {...props} wait={wait}>
		{(inputProps) => <>
			<input {...inputProps} ref={ref} type="file" accept={accept} multiple={multiple}
				className={styles.input} onChange={handleChange} />
			<div className={cx('ui-file-uploader', styles['file-btn'], icon && !wait && styles.icon, className)}>
				{!wait && (children || 'Выбрать файл')}
			</div>
		</>}
	</Element>;
});

FileInput.displayName = 'FileInput';
