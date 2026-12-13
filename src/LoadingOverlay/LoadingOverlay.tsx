import type { HTMLAttributes, ReactNode } from 'react';
import { Spinner, type SpinnerProps } from '../Spinner/Spinner';
import { cx } from '../helpers';
import styles from './style.module.scss';

export interface LoadingOverlayProps extends HTMLAttributes<HTMLDivElement> {
	/** Covers the content with a spinner and marks it busy. */
	active: boolean;
	children?: ReactNode;
	size?: SpinnerProps['size'];
	/** Keeps the spinner in view while a long list scrolls under it. */
	sticky?: boolean;
}

/** Content that stays in place while it reloads: dimmed under a spinner, not replaced by one. */
export const LoadingOverlay = ({ active, children, size = 'middle', sticky, className, ...props }: LoadingOverlayProps) => (
	<div {...props} aria-busy={active || undefined}
		className={cx(styles.overlay, active && styles.active, sticky && styles.sticky, className)}>
		{children}
		<div className={styles.cover} aria-hidden={!active}>
			{active && <div className={styles.indicator}><Spinner size={size} /></div>}
		</div>
	</div>
);
