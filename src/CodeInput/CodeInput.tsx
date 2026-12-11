import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { Field, fieldDescription, type FieldFeedback } from '../Field/Field';
import styles from './style.module.scss';

export interface CodeInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>, FieldFeedback {
	length?: number;
	fieldClassName?: string;
}

export const CodeInput = forwardRef<HTMLInputElement, CodeInputProps>(({
	label, note, error, full, id, length = 6, className, fieldClassName, ...props
}, ref) => {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	return <Field label={label} full={full} htmlFor={inputId} note={note} error={error} className={fieldClassName}>
		<div className={styles.code} style={{ '--code-length': length } as React.CSSProperties}>
			<div className={styles.cells} aria-hidden="true">
				{Array.from({ length }, (_, index) => <span key={index} />)}
			</div>
			<input inputMode="numeric" autoComplete="one-time-code" spellCheck={false} required
				{...props} ref={ref} id={inputId}
				className={[styles.input, className].filter(Boolean).join(' ')}
				type="text" dir="ltr" minLength={length} maxLength={length} pattern={`[0-9]{${length}}`}
				aria-invalid={props['aria-invalid'] ?? (error ? true : undefined)}
				aria-describedby={fieldDescription(inputId, note, error, props['aria-describedby'])} />
		</div>
	</Field>;
});
