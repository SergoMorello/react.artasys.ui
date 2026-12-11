import type { HTMLAttributes } from 'react';
import { cx } from '../../helpers';
import styles from './style.module.scss';

export interface ArrowProps extends HTMLAttributes<HTMLDivElement> {
	direction?: 'up' | 'down' | 'left' | 'right';
}

/** Decorative triangle used by the dropdowns. */
export const Arrow = ({ className, direction = 'down', ...props }: ArrowProps) => (
	<div aria-hidden="true" {...props} className={cx('ui-component-arrow', styles.container, direction && styles[direction], className)} />
);
