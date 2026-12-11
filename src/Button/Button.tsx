import { forwardRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { Loading } from '../Loading/Loading';
import { cx } from '../helpers';
import styles from './style.module.scss';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	/** Shows a loader and disables the button. */
	wait?: boolean;
	/** Same as `wait`. */
	loading?: boolean;
	/** A bare `<button>` without the library styles and wrapper. */
	unstyled?: boolean;
	classNameContainer?: string;
	styleContainer?: CSSProperties;
	variant?: 'primary' | 'light' | 'secondary' | 'secondary-light' | 'tertiary' | 'danger';
	size?: 'normal' | 'small' | 'large';
	icon?: 'left' | 'right' | 'only' | 'no';
	children?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
	children,
	className,
	classNameContainer,
	styleContainer,
	loading,
	unstyled,
	wait = loading ?? false,
	variant,
	size = 'normal',
	icon,
	...props
}, ref) => {
	const busy = {
		disabled: props.disabled || wait,
		'aria-busy': props['aria-busy'] ?? (wait ? true : undefined),
	};

	if (unstyled) {
		return <button {...props} {...busy} ref={ref} className={className}>{children}</button>;
	}

	return <div className={cx('ui-button-container', styles.container, classNameContainer)} style={styleContainer}>
		<button {...props} {...busy} ref={ref} className={cx(styles.btn, variant && styles[`btn-${variant}`],
			size && styles[`${size}-btn`], icon && !wait && styles[`icon-${icon}`], className)}>
			{wait ? <span className={styles.loadingLabel}>{children}</span> : children}
		</button>
		{wait && <div aria-hidden="true" className={cx('ui-button-spinner', styles['wait-indicator'], styles.active)}>
			<Loading color={variant === 'danger' ? 'primary' : variant} />
		</div>}
	</div>;
});

Button.displayName = 'Button';
