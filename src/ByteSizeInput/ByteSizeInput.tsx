import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react';
import { Field, fieldDescription, type FieldFeedback } from '../Field/Field';
import fieldStyles from '../Field/style.module.scss';
import selectStyles from '../NativeSelect/style.module.scss';
import styles from './style.module.scss';

const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'] as const;
export type ByteUnit = typeof units[number];

export interface ByteSizeInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>,
	'type' | 'min' | 'max' | 'value' | 'defaultValue' | 'onChange'>, FieldFeedback {
	value: number | null;
	onValueChange: (bytes: number | null) => void;
	unitLabel: string;
	defaultUnit?: ByteUnit;
	/** Class of the field around the row (label, note, error), as on Input. */
	fieldClassName?: string;
	/** Class of the unit select; `className` goes to the number input. */
	selectClassName?: string;
}

const scale = (unit: ByteUnit) => 1024 ** units.indexOf(unit);

export const ByteSizeInput = forwardRef<HTMLInputElement, ByteSizeInputProps>(({
	value, onValueChange, unitLabel, defaultUnit = 'MB', name, label, error, note, full, id, className, fieldClassName, selectClassName, ...props
}, ref) => {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const [unit, setUnit] = useState(defaultUnit);
	return <Field label={label} htmlFor={inputId} note={note} error={error} full={full} className={fieldClassName}>
		<div className={styles.row}>
			<input {...props} id={inputId} ref={ref} className={[fieldStyles.control, className].filter(Boolean).join(' ')}
				type="number" min={0} step={props.step ?? 'any'} value={value === null ? '' : value / scale(unit)}
				onChange={event => {
					const amount = event.currentTarget.valueAsNumber;
					onValueChange(Number.isFinite(amount) ? amount * scale(unit) : null);
				}}
				aria-invalid={props['aria-invalid'] ?? (error ? true : undefined)}
				aria-describedby={fieldDescription(inputId, note, error, props['aria-describedby'])} />
			<select className={[fieldStyles.control, selectStyles.select, selectClassName].filter(Boolean).join(' ')} aria-label={unitLabel} value={unit} disabled={props.disabled || props.readOnly}
				onChange={event => setUnit(event.currentTarget.value as ByteUnit)}>
				{units.map(item => <option key={item}>{item}</option>)}
			</select>
		</div>
		{name && <input type="hidden" name={name} value={value ?? ''} disabled={props.disabled} form={props.form} />}
	</Field>;
});
