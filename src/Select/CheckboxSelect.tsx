import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type ReactElement, type RefAttributes } from 'react';
import { Field, fieldDescription, type FieldFeedback } from '../Field/Field';
import fieldStyles from '../Field/style.module.scss';
import styles from './picker.module.scss';

export interface CheckboxSelectOption<Value extends string | number> {
	value: Value;
	label: string;
	disabled?: boolean;
	hint?: string;
}

export interface CheckboxSelectProps<Value extends string | number> extends FieldFeedback {
	id?: string;
	placeholder?: string;
	options: readonly CheckboxSelectOption<Value>[];
	value: readonly Value[];
	onChange: (value: Value[]) => void;
	onBlur?: () => void;
	disabled?: boolean;
}

export const CheckboxSelect = forwardRef<HTMLButtonElement, CheckboxSelectProps<string | number>>(({
	id, label, placeholder = 'Select options', options, value, onChange, onBlur, disabled, note, error, full,
}, ref) => {
	const generatedId = useId();
	const triggerId = id ?? generatedId;
	const listId = `${triggerId}-options`;
	const labelId = label ? `${triggerId}-label` : undefined;
	const selectionId = `${triggerId}-selection`;
	const wrapper = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const [expanded, setExpanded] = useState(false);
	const unavailable = disabled || options.length === 0;
	const open = expanded && !unavailable;
	const selected = options.filter(option => value.includes(option.value));

	useImperativeHandle(ref, () => trigger.current!, []);

	useEffect(() => {
		if (unavailable) setExpanded(false);
	}, [unavailable]);

	useEffect(() => {
		if (!open) return;
		const closeOutside = (event: PointerEvent) => {
			if (event.target instanceof Node && !wrapper.current?.contains(event.target)) setExpanded(false);
		};
		document.addEventListener('pointerdown', closeOutside);
		return () => document.removeEventListener('pointerdown', closeOutside);
	}, [open]);

	return (
		<Field htmlFor={triggerId} label={label && <span id={labelId}>{label}</span>} note={note} error={error} full={full}>
			<div className={`${styles.picker} ${styles.checkboxPicker}`} data-open={open || undefined} ref={wrapper}
				onBlur={event => {
					if (event.currentTarget.contains(event.relatedTarget)) return;
					setExpanded(false);
					onBlur?.();
				}}
				onKeyDown={event => {
					if (event.key !== 'Escape' || !open) return;
					event.preventDefault();
					event.stopPropagation();
					trigger.current?.focus();
					setExpanded(false);
				}}>
				<button type="button" id={triggerId} ref={trigger} className={`${fieldStyles.control} ${styles.trigger}`}
					aria-labelledby={[labelId, selectionId].filter(Boolean).join(' ')} aria-expanded={open}
					aria-controls={open ? listId : undefined} aria-invalid={error ? true : undefined}
					aria-describedby={fieldDescription(triggerId, note, error)} disabled={unavailable}
					onClick={() => setExpanded(!open)}>
					<span id={selectionId} className={selected.length ? undefined : styles.placeholder}>
						{selected.length ? selected.map(option => option.label).join(', ') : placeholder}
					</span>
				</button>
				{open && (
					<fieldset id={listId} className={`${styles.menu} ${styles.choices}`}
						aria-labelledby={labelId ?? selectionId}>
						{options.map(option => (
							<label className={styles.choice} key={option.value}>
								<input type="checkbox" checked={value.includes(option.value)} disabled={option.disabled}
									onChange={event => onChange(event.currentTarget.checked
										? [...value, option.value]
										: value.filter(item => item !== option.value))} />
								<span>{option.label}{option.hint && <small> · {option.hint}</small>}</span>
							</label>
						))}
					</fieldset>
				)}
			</div>
		</Field>
	);
}) as <Value extends string | number>(
	props: CheckboxSelectProps<Value> & RefAttributes<HTMLButtonElement>
) => ReactElement | null;
