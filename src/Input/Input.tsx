import { forwardRef, useCallback, useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { InputMask, type Track } from '@react-input/mask';
import { Field, fieldDescription, type FieldFeedback } from '../Field/Field';
import fieldStyles from '../Field/style.module.scss';
import { AutoTextarea } from './AutoTextarea';
import { amountPattern, formatAmount } from './amount';
import { formatPhone, getPhoneFormat, phoneReplacement, trackPhone, type PhoneRegion } from './phone';
import styles from './input.module.scss';

interface InputFieldProps extends FieldFeedback {
	htmlFor?: string;
	fieldClassName?: string;
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement>, InputFieldProps {
	textarea?: boolean;
	rows?: number;
	maxRows?: number;
	cols?: number;
	wrap?: string;
	phoneRegion?: PhoneRegion;
	/** Shown at the start of a single-line field, e.g. a search icon; not used with `textarea`. Decorative: give the field a label or aria-label. */
	icon?: ReactNode;
	/** `false` hides the browser's clear (×) button of a `type="search"` field. Default `true`. */
	clearable?: boolean;
}

export const Input = forwardRef<HTMLInputElement | HTMLTextAreaElement, InputProps>(({
	label, htmlFor, full, note, error, fieldClassName, textarea, rows, maxRows, cols, wrap, phoneRegion, icon, clearable = true, type, ...props
}, ref) => {
	const withIcon = Boolean(icon) && !textarea;
	const generatedId = useId();
	const id = props.id ?? htmlFor ?? generatedId;
	const attributes = {
		...props,
		id,
		className: [fieldStyles.control, withIcon && styles.iconControl, !clearable && styles.noClear, props.className].filter(Boolean).join(' '),
		'aria-invalid': props['aria-invalid'] ?? (error ? true : undefined),
		'aria-describedby': fieldDescription(id, note, error, props['aria-describedby']),
	};

	const phoneFormat = getPhoneFormat(phoneRegion);
	const phoneTrack = useCallback<Track>(tracking => trackPhone(tracking, phoneFormat), [phoneFormat]);

	const renderControl = () => {
		if (textarea) {
			return <AutoTextarea {...attributes} rows={rows} maxRows={maxRows} cols={cols} wrap={wrap}
				ref={ref as Ref<HTMLTextAreaElement>} />;
		}

		const inputRef = ref as Ref<HTMLInputElement>;

		if (type === 'tel' && phoneFormat) {
			const masked = (value: InputProps['value']) => typeof value === 'string' ? formatPhone(value, phoneRegion) : value;
			return <InputMask placeholder={phoneFormat.placeholder} {...attributes} type="tel"
				mask={phoneFormat.mask} replacement={phoneReplacement} track={phoneTrack}
				value={masked(props.value)} defaultValue={masked(props.defaultValue)} ref={inputRef} />;
		}

		if (type === 'money') {
			const formattedValue = (value: InputProps['value']) => typeof value === 'string' || typeof value === 'number'
				? formatAmount(String(value)) : value;

			return <input {...attributes} type="text" inputMode="decimal" pattern={amountPattern}
				className={`${attributes.className} ${styles.money}`}
				value={formattedValue(props.value)} defaultValue={formattedValue(props.defaultValue)} ref={inputRef}
				onChange={event => {
					const input = event.currentTarget;
					const previous = input.value;
					const formatted = formatAmount(previous);
					if (previous !== formatted) {
						const count = previous.slice(0, input.selectionStart ?? 0).replace(/\s/g, '').length;
						const leadingZero = formatted.startsWith('0') && !/^\s*\d/.test(previous) && count > 0;
						let remaining = count + Number(leadingZero);
						let caret = 0;
						while (remaining > 0 && caret < formatted.length) {
							if (formatted[caret++] !== ' ') remaining--;
						}
						input.value = formatted;
						input.setSelectionRange(caret, caret);
					}
					props.onChange?.(event);
				}}
				onKeyDown={event => {
					props.onKeyDown?.(event);
					const input = event.currentTarget;
					const caret = input.selectionStart;
					if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
						caret === null || caret !== input.selectionEnd) return;
					if (event.key === 'Backspace' && input.value[caret - 1] === ' ' && caret > 1) {
						input.setSelectionRange(caret - 2, caret);
					}
					if (event.key === 'Delete' && input.value[caret] === ' ' && caret + 1 < input.value.length) {
						input.setSelectionRange(caret, caret + 2);
					}
				}} />;
		}

		return <input placeholder={type === 'tel' ? '+…' : undefined} {...attributes} type={type} ref={inputRef} />;
	};

	return <Field label={label} htmlFor={id} full={full} note={note} error={error} className={fieldClassName}>
		{withIcon ? <span className={styles.withIcon}>
			<span className={styles.icon} aria-hidden="true">{icon}</span>
			{renderControl()}
		</span> : renderControl()}
	</Field>;
});

export type FieldInputProps = InputHTMLAttributes<HTMLInputElement> & InputFieldProps;

export const FieldInput = forwardRef<HTMLInputElement, FieldInputProps>((props, ref) => <Input {...props} ref={ref} />);

