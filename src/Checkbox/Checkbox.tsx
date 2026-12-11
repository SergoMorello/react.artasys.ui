import { forwardRef, type ChangeEvent, type ForwardedRef, type ReactElement, type RefAttributes } from 'react';
import { Element, type ElementProps } from '../Form/Element/Element';
import { cx } from '../helpers';
import type { UIComponent } from '../ui-types';
import styles from './style.module.scss';

export interface CheckboxProps<T extends string | number | boolean = string> extends Omit<UIComponent<ElementProps<HTMLInputElement>>, 'value'> {
	type?: 'checkbox' | 'radio';
	value?: T;
	onChecked?: (status: boolean, value: T) => void;
}

const CheckboxInput = <T extends string | number | boolean>({
	type = 'checkbox',
	hiddenContainer = true,
	placeholder,
	onChecked,
	onChange,
	brand: _brand,
	...props
}: CheckboxProps<T>, ref: ForwardedRef<HTMLInputElement>) => {
	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		onChange?.(event);
		onChecked?.(event.target.checked, props.value as T);
	};

	return <Element {...props} hiddenContainer={hiddenContainer}>
		{(inputProps) => <div className={cx('ui-checkbox-container', styles.container)}>
			<input {...inputProps} ref={ref} type={type} onChange={handleChange}
				className={cx('ui-checkbox', styles.input, inputProps.className)} />
			<span className={cx('ui-checkbox-indicator', styles.indicator)} aria-hidden="true" />
			<span className={cx('ui-checkbox-text', styles.text)}>{placeholder}</span>
		</div>}
	</Element>;
};

export const Checkbox = forwardRef(CheckboxInput) as <T extends string | number | boolean = string>(
	props: CheckboxProps<T> & RefAttributes<HTMLInputElement>
) => ReactElement;
