import type { ReactNode } from 'react';
import styles from './style.module.scss';

export interface FieldFeedback {
	label?: ReactNode;
	note?: ReactNode;
	error?: ReactNode;
	full?: boolean;
}

export interface FieldProps extends FieldFeedback {
	htmlFor?: string;
	className?: string;
	children?: ReactNode;
}

export const fieldDescription = (id: string, note?: ReactNode, error?: ReactNode, description?: string) =>
	[description, error && `${id}-error`, note && `${id}-note`].filter(Boolean).join(' ') || undefined;

export const Field = ({ label, htmlFor, full, note, error, className, children }: FieldProps) => (
	<div className={[styles.field, full && styles.full, className].filter(Boolean).join(' ')}>
		{label && <label className={styles.label} htmlFor={htmlFor}>{label}</label>}
		{children}
		{error && <small className={styles.error} id={htmlFor && `${htmlFor}-error`}>{error}</small>}
		{note && <small className={styles.note} id={htmlFor && `${htmlFor}-note`}>{note}</small>}
	</div>
);
