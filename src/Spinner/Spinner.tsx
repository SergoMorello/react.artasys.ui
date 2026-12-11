import type { HTMLAttributes } from 'react';
import { cx } from '../helpers';
import type { UIComponent } from '../ui-types';
import styles from './style.module.scss';

export interface SpinnerProps extends UIComponent<HTMLAttributes<HTMLDivElement>> {
	size?: 'small' | 'middle' | 'large';
	/** White spinner for dark backgrounds. */
	contrast?: boolean;
}

export const Spinner = ({ size, contrast, className, brand: _brand, ...props }: SpinnerProps) => (
	<div role="status" aria-label="Загрузка" {...props}
		className={cx('ui-spinner', styles.spinner, size && styles[size], size && `ui-spinner-${size}`,
			contrast && styles['ui-spinner-contrast'], className)} />
);
