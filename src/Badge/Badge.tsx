import type { HTMLAttributes, ReactNode } from 'react';
import styles from './style.module.scss';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
	tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
	size?: 'sm' | 'lg';
	dot?: boolean;
	icon?: ReactNode;
	rounded?: boolean;
	outline?: boolean;
	pulse?: boolean;
	/** Filled with the tone colour, for counters and price marks over images. */
	solid?: boolean;
}

export const Badge = ({
	tone = 'neutral', size = 'sm', dot, icon, rounded, outline, pulse, solid, className, children, ...props
}: BadgeProps) => <span {...props} data-tone={tone} data-size={size} data-rounded={rounded || undefined}
	data-outline={outline || undefined} data-solid={solid || undefined} className={[styles.badge, className].filter(Boolean).join(' ')}>
	{dot && <span className={styles.dot} data-pulse={pulse || undefined} aria-hidden="true" />}
	{icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
	{children}
</span>;

export interface NotificationBadgeProps {
	count: number;
	label: string;
	max?: number;
}

export const NotificationBadge = ({ count, label, max = 99 }: NotificationBadgeProps) => count > 0
	? <Badge tone="info" rounded><span aria-hidden="true">{count > max ? `${max}+` : count}</span><span className={styles.visuallyHidden}>{label}</span></Badge>
	: null;
