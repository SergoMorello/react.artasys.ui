import { useEffect, useId, useState, type HTMLAttributes, type KeyboardEvent, type MouseEvent } from 'react';
import { Field, fieldDescription, type FieldFeedback } from '../Field/Field';
import { cx } from '../helpers';
import styles from './style.module.scss';

export interface StepperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, FieldFeedback {
	value: number;
	onChange?: (value: number) => void;
	min?: number;
	max?: number;
	step?: number;
	disabled?: boolean;
	size?: 'normal' | 'small';
	/** Accessible name of the number field when there is no visible `label`, e.g. «Количество». */
	inputLabel?: string;
	decrementLabel?: string;
	incrementLabel?: string;
	/** Text after the number, e.g. «шт.». */
	unit?: string;
	name?: string;
	fieldClassName?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Number with − and + buttons, e.g. a quantity in a cart. The typed value is applied on blur or Enter
 * and kept within `min`…`max`. Clicks stay inside: the stepper can sit in a link card.
 */
export const Stepper = ({
	value, onChange, min = 1, max = Number.MAX_SAFE_INTEGER, step = 1, disabled, size = 'normal',
	inputLabel = 'Количество', decrementLabel = 'Уменьшить', incrementLabel = 'Увеличить', unit, name,
	label, note, error, full, fieldClassName, className, id, ...props
}: StepperProps) => {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const [draft, setDraft] = useState(String(value));

	useEffect(() => setDraft(String(value)), [value]);

	const commit = (next: number) => {
		const normalized = Number.isFinite(next) ? clamp(next, min, max) : value;
		setDraft(String(normalized));
		if (normalized !== value) onChange?.(normalized);
	};

	const stay = (event: MouseEvent) => {
		event.preventDefault();
		event.stopPropagation();
	};

	const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			commit(Number(draft));
		}
		if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
			event.preventDefault();
			commit(value + (event.key === 'ArrowUp' ? step : -step));
		}
	};

	return <Field label={label} htmlFor={inputId} note={note} error={error} full={full} className={fieldClassName}>
		<div {...props} className={cx(styles.stepper, size === 'small' && styles.small, full && styles.full, className)}
			data-disabled={disabled || undefined} onClick={stay}>
			<button type="button" className={styles.button} aria-label={decrementLabel} aria-controls={inputId}
				disabled={disabled || value <= min} onClick={() => commit(value - step)}>
				<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8" /></svg>
			</button>
			<span className={styles.value}>
				<input id={inputId} name={name} className={styles.input} type="text" inputMode="numeric" autoComplete="off"
					value={draft} disabled={disabled} size={Math.max(String(max).length > 6 ? 3 : 2, draft.length)}
					aria-label={label ? undefined : inputLabel}
					aria-invalid={error ? true : undefined}
					aria-describedby={fieldDescription(inputId, note, error)}
					onChange={event => setDraft(event.target.value.replace(/[^\d-]/g, ''))}
					onFocus={event => event.target.select()}
					onBlur={() => commit(Number(draft))}
					onKeyDown={handleKey} />
				{unit && <span className={styles.unit}>{unit}</span>}
			</span>
			<button type="button" className={styles.button} aria-label={incrementLabel} aria-controls={inputId}
				disabled={disabled || value >= max} onClick={() => commit(value + step)}>
				<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8M6 2v8" /></svg>
			</button>
		</div>
	</Field>;
};
