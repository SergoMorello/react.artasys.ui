import type { CSSProperties, HTMLAttributes } from 'react';
import { cx } from '../helpers';
import styles from './style.module.scss';

export interface ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	/** Percent, 0–100. */
	value?: number | string;
	size?: 'small' | 'middle' | 'large';
	/** Ring instead of a bar. */
	radius?: boolean;
}

/** @deprecated Use ProgressProps. */
export type IProgress = ProgressProps;

export const Progress = ({ value = 0, size, radius = false, className, style, ...props }: ProgressProps) => {
	const percent = Math.min(100, Math.max(0, Math.ceil(Number(value) * 10) / 10 || 0));
	const progress = radius ? `${3.6 * percent}deg` : `${percent}%`;

	return <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} {...props}
		className={cx('ui-progress', styles.container, size && styles[size], radius && styles.radius, className)}
		data-progress={percent} style={{ '--progress': progress, ...style } as CSSProperties} />;
};
