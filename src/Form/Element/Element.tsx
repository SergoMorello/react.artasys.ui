import { cloneElement, type AllHTMLAttributes, type CSSProperties, type ReactElement } from 'react';
import { Loading } from '../../Loading/Loading';
import { cx } from '../../helpers';
import styles from './style.module.scss';

export interface ElementProps<T = any> extends Omit<AllHTMLAttributes<T>, 'children' | 'value'> {
	/** Renders the control; receives the remaining props. */
	children?: ((props: AllHTMLAttributes<T>) => ReactElement) | AllHTMLAttributes<T>['children'];
	error?: string;
	formvalue?: string | number;
	disabled?: boolean;
	placeholder?: string;
	styleContainer?: CSSProperties;
	classNameContainer?: string;
	classNameContainerElement?: string;
	beforeElement?: ReactElement;
	afterElement?: ReactElement;
	hiddenContainer?: boolean;
	withBorder?: boolean;
	wait?: boolean;
}

/** Legacy field shell with a floating placeholder. New code uses `Field`. */
export const Element = ({
	children,
	beforeElement,
	afterElement,
	error,
	placeholder,
	styleContainer,
	classNameContainer,
	classNameContainerElement,
	hiddenContainer,
	formvalue: _formvalue,
	wait,
	withBorder = false,
	...props
}: ElementProps) => <>
	<label style={styleContainer} className={cx('ui-form-element-container', styles.container, error && styles.error,
		props.disabled && styles.disabled, hiddenContainer && styles.hidden, withBorder && styles.border, classNameContainer)}>
		<div className={cx('ui-form-element', styles.element, classNameContainerElement)}>
			{beforeElement && cloneElement(beforeElement, { key: 'ui-before-element' })}
			{typeof children === 'function' ? children(props) : null}
			{!(placeholder && wait) && <span className={cx('ui-form-element-placeholder', styles.placeholder)}>{placeholder}</span>}
			{wait && <Loading />}
			{afterElement && cloneElement(afterElement, { key: 'ui-after-element' })}
		</div>
	</label>
	{error && <div role="alert" className={cx('ui-form-error', styles.error)}>{error}</div>}
</>;
