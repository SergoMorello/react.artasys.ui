import { forwardRef, useId, type OptionHTMLAttributes, type OptgroupHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { Field, fieldDescription, type FieldFeedback } from '../Field/Field';
import fieldStyles from '../Field/style.module.scss';
import styles from './style.module.scss';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldFeedback {
	htmlFor?: string;
	/** Class of the field around the select (label, note, error), as on Input. */
	fieldClassName?: string;
}

export const SelectOption = (props: OptionHTMLAttributes<HTMLOptionElement>) => <option {...props} />;
export const SelectOptgroup = (props: OptgroupHTMLAttributes<HTMLOptGroupElement>) => <optgroup {...props} />;

export const NativeSelect = Object.assign(forwardRef<HTMLSelectElement, SelectProps>(({
	label, htmlFor, full, error, note, id, className, fieldClassName, ...props
}, ref) => {
	const generatedId = useId();
	const currentId = id ?? htmlFor ?? generatedId;
	return <Field label={label} full={full} htmlFor={currentId} error={error} note={note} className={fieldClassName}>
		<select {...props} id={currentId} ref={ref}
			className={[fieldStyles.control, styles.select, className].filter(Boolean).join(' ')}
			aria-invalid={props['aria-invalid'] ?? (error ? true : undefined)}
			aria-describedby={fieldDescription(currentId, note, error, props['aria-describedby'])} />
	</Field>;
}), { Option: SelectOption, Optgroup: SelectOptgroup });
