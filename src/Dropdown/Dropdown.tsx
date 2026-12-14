import {
	AllHTMLAttributes,
	ReactNode,
	useRef,
	useState,
	FunctionComponentElement,
	useEffect,
	forwardRef,
	useId,
	type FocusEvent,
	type KeyboardEvent,
	type MouseEvent,
	type Ref,
} from "react";
import styles from "./style.module.scss";
import { Arrow } from "../Components/Arrow/Arrow";
import { cx } from "../helpers";
import type { DropdownItemProps } from "./DropdownItem";
import { DropdownContext } from "./DropdownContext";
import { DropdownItems } from "./DropdownItems";
import type { UIComponent } from "../ui-types";

export interface DropdownProps extends UIComponent<AllHTMLAttributes<HTMLDivElement>> {
	direction?: 'down' | 'up';
	position?: 'left' | 'right';
	/** The content keeps its own click; only the arrow opens the list. */
	split?: boolean;
	/** Opens on mouse hover and closes shortly after the pointer leaves. */
	hover?: boolean;
	/** The list opens in the flow under the button and pushes what follows down, as in a mobile menu. */
	inline?: boolean;
	arrow?: boolean;
	/** Replaces the default triangle; it turns over while the list is open, like the triangle. */
	arrowIcon?: ReactNode;
	items?: FunctionComponentElement<DropdownItemProps> | FunctionComponentElement<DropdownItemProps>[];
	disabled?: boolean;
	enableRerenderItems?: boolean;
	onShow?: () => void;
	onHide?: () => void;
};

const HOVER_OPEN_DELAY = 50;
const HOVER_CLOSE_DELAY = 200;

/** Открытый по наведению список: следующий такой закрывает его сразу, не дожидаясь задержки закрытия. */
let closeOpenHover: (() => void) | null = null;

const setRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
	if (typeof ref === 'function') ref(value);
	else if (ref) (ref as { current: T | null }).current = value;
};

export const Dropdown = forwardRef<HTMLDivElement, DropdownProps>(({
	children,
	className,
	items,
	arrow = true,
	arrowIcon,
	direction = 'down',
	position = 'right',
	split = false,
	disabled,
	hover = false,
	inline = false,
	enableRerenderItems = true,
	onShow,
	onHide,
	onKeyDown,
	onMouseEnter,
	onMouseLeave,
	onBlur,
	...props
}, ref) => {
	const listId = useId();
	const containerRef = useRef<HTMLDivElement | null>(null);
	const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
	const pointerInside = useRef(false);
	const [isOpen, setOpen] = useState(false);
	const callbacks = useRef({ onShow, onHide });
	callbacks.current = { onShow, onHide };
	const wasOpen = useRef(false);
	const closeRef = useRef(() => {});
	// Стабильная ссылка: по ней список узнаёт себя в closeOpenHover
	const closeSelf = useRef(() => closeRef.current()).current;

	const clearHoverTimeout = () => {
		if (hoverTimeout.current) {
			clearTimeout(hoverTimeout.current);
			hoverTimeout.current = null;
		}
	};

	const close = () => {
		clearHoverTimeout();
		setOpen(false);
	};

	const open = (focus = true) => {
		if (disabled) return;
		setOpen(true);
		if (focus) containerRef.current?.focus();
	};

	const toggle = () => {
		if (isOpen) close();
		else open();
	};

	const handleClick = (event: MouseEvent) => {
		if (split) return;
		if (!isOpen) event.preventDefault();
		// Hovering already opened it: a click must not close it right away
		if (hover && isOpen) return;
		toggle();
	};

	const handleClickArrow = (event: MouseEvent) => {
		if (!split) return;
		event.stopPropagation();
		toggle();
	};

	const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
		onBlur?.(event);
		if (event.currentTarget.contains(event.relatedTarget)) return;
		// The pointer is still over a hover dropdown: leaving it closes the list
		if (hover && pointerInside.current) return;
		close();
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		onKeyDown?.(event);
		if (event.defaultPrevented || disabled) return;

		if (event.key === 'Escape' && isOpen) {
			event.preventDefault();
			close();
			containerRef.current?.focus();
			return;
		}

		const onContainer = event.target === event.currentTarget;
		if (onContainer && (event.key === 'Enter' || event.key === ' ')) {
			event.preventDefault();
			toggle();
			return;
		}

		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			const list = document.getElementById(listId);
			const focusable = Array.from(list?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? []);
			if (!isOpen) {
				if (!onContainer) return;
				event.preventDefault();
				open();
				return;
			}
			if (!focusable.length) return;
			event.preventDefault();
			const index = focusable.indexOf(document.activeElement as HTMLElement);
			const next = event.key === 'ArrowDown'
				? focusable[(index + 1) % focusable.length]
				: focusable[(index <= 0 ? focusable.length : index) - 1];
			next.focus();
		}
	};

	const handleMouseEnter = (event: MouseEvent<HTMLDivElement>) => {
		onMouseEnter?.(event);
		pointerInside.current = true;
		if (!hover || disabled) return;
		clearHoverTimeout();
		if (isOpen) return;
		hoverTimeout.current = setTimeout(() => {
			hoverTimeout.current = null;
			open(false);
		}, HOVER_OPEN_DELAY);
	};

	const handleMouseLeave = (event: MouseEvent<HTMLDivElement>) => {
		onMouseLeave?.(event);
		pointerInside.current = false;
		clearHoverTimeout();
		if (!hover || !isOpen) return;
		hoverTimeout.current = setTimeout(() => {
			hoverTimeout.current = null;
			close();
		}, HOVER_CLOSE_DELAY);
	};

	useEffect(() => {
		if (disabled && isOpen) close();
	}, [disabled]);

	closeRef.current = close;

	useEffect(() => {
		if (!hover || !isOpen) return;
		if (closeOpenHover !== closeSelf) closeOpenHover?.();
		closeOpenHover = closeSelf;
		return () => {
			if (closeOpenHover === closeSelf) closeOpenHover = null;
		};
	}, [hover, isOpen]);

	useEffect(() => clearHoverTimeout, []);

	useEffect(() => {
		if (isOpen === wasOpen.current) return;
		wasOpen.current = isOpen;
		if (isOpen) callbacks.current.onShow?.();
		else callbacks.current.onHide?.();
	}, [isOpen]);

	const classNames = cx('ui-dropdown', styles.container, className, direction && styles[direction],
		position && styles[position], split && styles.split, inline && styles.inline, isOpen && styles.opened);

	const showArrow = arrow && !disabled;
	const arrowElement = showArrow && <Arrow className={styles['arrow']} onClick={handleClickArrow}>{arrowIcon}</Arrow>;

	return(<DropdownContext.Provider value={{
		close
	}}>
		<div
			{...props}
			className={classNames}
			ref={(element) => {
				containerRef.current = element;
				setRef(ref, element);
			}}
			onMouseEnter={handleMouseEnter}
			onMouseLeave={handleMouseLeave}
			onKeyDown={handleKeyDown}
			tabIndex={disabled ? -1 : (props.tabIndex ?? 0)}
			aria-haspopup="true"
			aria-expanded={isOpen}
			aria-controls={disabled ? undefined : listId}
			aria-disabled={disabled || undefined}
			onBlur={handleBlur}
		>
			<div className={styles['content']} onClick={handleClick}>
				{position === 'left' && arrowElement}
				<div
					className={styles['block'] + ' ui-dropdown-block' + (isOpen ? ' ' + styles['hide'] : '')}
				>
					{children}
				</div>
				{position === 'right' && arrowElement}
			</div>
			<DropdownItems
				id={listId}
				isOpen={isOpen}
				disabled={disabled}
				enableRerenderItems={enableRerenderItems}
				inline={inline}
				items={items}
			/>
		</div>
	</DropdownContext.Provider>);
});

Dropdown.displayName = 'Dropdown';

