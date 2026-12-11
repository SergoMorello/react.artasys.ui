import { useContext, useEffect, type LiHTMLAttributes, type MouseEvent, type ReactElement } from 'react';
import { cx, Style } from '../helpers';
import { LegacySelectContext } from './LegacySelectContext';
import styles from './style.module.scss';

export interface LegacySelectOptionProps extends LiHTMLAttributes<HTMLLIElement> {
	value?: string;
	disabled?: boolean;
	children?: string | ReactElement;
}

/** @deprecated Use LegacySelectOptionProps. */
export type IOption = LegacySelectOptionProps;

export const LegacySelectOption = ({ children, value, disabled, hidden, onClick, className, ...props }: LegacySelectOptionProps) => {
	const context = useContext(LegacySelectContext);
	const active = context.selected === value;

	const handleClick = (event: MouseEvent<HTMLLIElement>) => {
		if (typeof value === 'undefined' || disabled) return;
		context.setSelect(value);
		onClick?.(event);
	};

	useEffect(() => {
		if (children && (active || !context.emptyValue.current)) {
			context.setTitle(children);
			if (!context.emptyValue.current && value) {
				context.setSelected(value);
			}
			context.emptyValue.current = true;
		}
	}, [context.selected, context.emptyValue.current]);

	if (hidden) return null;

	return <li role="option" aria-selected={active} aria-disabled={disabled || undefined} {...props} onClick={handleClick}
		className={cx(Style('ui-select-option', styles, 'select'), styles.option, active && styles.active, active && 'active',
			disabled && styles.disabled, disabled && 'disabled', className)}>
		{children}
	</li>;
};
