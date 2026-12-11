import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Field, fieldDescription, type FieldFeedback } from '../Field/Field';
import styles from './style.module.scss';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>, FieldFeedback {
	description?: ReactNode;
	panel?: boolean;
	fieldClassName?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(({
	label, description, note, error, full, panel, id, className, fieldClassName, ...props
}, ref) => {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const detailId = description ? `${inputId}-description` : undefined;
	return <Field htmlFor={inputId} note={note} error={error} full={full} className={fieldClassName}>
		<div className={panel ? `${styles.switch} ${styles.panel}` : styles.switch}>
			<input {...props} id={inputId} ref={ref} type="checkbox" role="switch"
				className={[styles.input, className].filter(Boolean).join(' ')}
				aria-labelledby={props['aria-labelledby'] ?? (label && !props['aria-label'] ? `${inputId}-label` : undefined)}
				aria-invalid={props['aria-invalid'] ?? (error ? true : undefined)}
				aria-describedby={fieldDescription(inputId, note, error, [props['aria-describedby'], detailId].filter(Boolean).join(' '))} />
			<label className={styles.label} htmlFor={inputId}>
				{(label || description) && <span className={styles.copy}>
					{label && <strong id={`${inputId}-label`}>{label}</strong>}
					{description && <small id={detailId}>{description}</small>}
				</span>}
				<span className={styles.track} aria-hidden="true" />
			</label>
		</div>
	</Field>;
});
