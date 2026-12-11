import type { HTMLAttributes } from 'react';
import { cx } from '../helpers';
import styles from './style.module.scss';

export interface LoadingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
	color?: 'primary' | 'light' | 'secondary' | 'secondary-light' | 'tertiary';
}

/** Four pulsing dots over the parent, e.g. inside a busy button. */
export const Loading = ({ color = 'primary', className, ...props }: LoadingProps) => (
	<div aria-hidden="true" {...props}
		className={cx('ui-loading', styles.loading, color && styles[color], color && `ui-loading-${color}`, className)}>
		<div className={styles.dot} />
		<div className={styles.dot} />
		<div className={styles.dot} />
		<div className={styles.dot} />
	</div>
);
