import {
	useContext,
	AllHTMLAttributes,
	ReactElement,
	MouseEvent
} from "react";
import { cx } from "../helpers";
import styles from "./style.module.scss";
import { DropdownContext, type TChildrenAction } from "./DropdownContext";

export type { TChildrenAction };

export interface DropdownItemProps extends Omit<AllHTMLAttributes<HTMLLIElement>, 'children'> {
	children?: ((action: TChildrenAction) => ReactElement) | string | ReactElement;
	autoClose?: boolean;
	active?: boolean;
};

export const DropdownItem = ({
	children,
	onClick,
	autoClose = true,
	active,
	className,
	...props
}: DropdownItemProps) => {
	const context = useContext(DropdownContext);

	const handleClick = (e: MouseEvent<HTMLLIElement>) => {
		if (typeof onClick === 'function') {
			onClick(e);
		}
		if (autoClose) {
			context.close();
		}
	};

	const classNames = cx('ui-dropdown-item', styles.item, active && styles.active, active && 'active', className);

	return(<li
		{...props}
		onClick={handleClick}
		className={classNames}
	>
		{typeof children === 'function' ? children(context) : children}
	</li>);
};