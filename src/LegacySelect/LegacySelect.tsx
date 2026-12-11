import {
	forwardRef,
	useEffect,
	useId,
	useImperativeHandle,
	useRef,
	useState,
	type ChangeEvent,
	type FunctionComponentElement,
	type KeyboardEvent,
	type ReactNode
} from 'react';
import { Element, type ElementProps } from '../Form/Element/Element';
import { Arrow } from '../Components/Arrow/Arrow';
import { Style } from '../helpers';
import { LegacySelectContext } from './LegacySelectContext';
import { LegacySelectOption, type LegacySelectOptionProps } from './LegacySelectOption';
import { LegacySelectOptgroup, type LegacySelectOptgroupProps } from './LegacySelectOptgroup';
import styles from './style.module.scss';

export type TOptionElement = FunctionComponentElement<LegacySelectOptionProps> | FunctionComponentElement<LegacySelectOptionProps>[] | ReactNode;

export interface LegacySelectProps extends Omit<ElementProps, 'children'> {
	children?: TOptionElement | FunctionComponentElement<LegacySelectOptgroupProps> | FunctionComponentElement<LegacySelectOptgroupProps>[];
	onChangeSelect?: (value: string) => void;
	value?: string;
}

/** @deprecated Use LegacySelectProps. */
export type ISelect = LegacySelectProps;

/**
 * Custom list select over a hidden input, kept for older screens.
 * New code uses `Select` (native), `Select.Editable` or `Select.Checkbox`.
 */
const LegacySelectBase = forwardRef<HTMLInputElement, LegacySelectProps>(({ children, onChangeSelect, value, formvalue, ...props }, ref) => {
	const listId = useId();
	const containerRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const emptyValue = useRef(false);

	const [isOpen, setOpen] = useState(false);
	const [selected, setSelected] = useState('');
	const [title, setTitle] = useState<ReactNode>();

	const open = () => {
		if (!props.disabled) setOpen(true);
	};

	const close = () => setOpen(false);

	const triggerNativeEvent = (value: string) => {
		const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
		setValue?.call(inputRef.current, value);
		inputRef.current?.dispatchEvent(new Event('input', { bubbles: true }));
	};

	const setSelect = (next: string) => {
		onChangeSelect?.(next);
		if (typeof value === 'undefined') setSelected(next);
		close();
	};

	const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
		if (props.disabled) return;
		props.onInput?.(event);
		props.onChange?.(event);
		setSelected(event.target.value);
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === 'Escape' && isOpen) {
			event.preventDefault();
			close();
		} else if ((event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') && !isOpen) {
			event.preventDefault();
			open();
		}
	};

	useEffect(() => {
		if (selected) triggerNativeEvent(selected);
	}, [selected]);

	useEffect(() => {
		setSelected(String(value ?? formvalue));
	}, [value, formvalue]);

	// Shown before the transition starts and hidden after it ends, so the closed list takes no space
	useEffect(() => {
		const element = containerRef.current;
		if (!element) return;
		const { classList } = element;
		if (isOpen) {
			classList.remove(styles.hidden);
			requestAnimationFrame(() => {
				classList.add(styles.opened);
				element.focus();
			});
			return;
		}
		if (classList.contains(styles.opened)) {
			element.ontransitionend = () => {
				classList.add(styles.hidden);
				element.ontransitionend = null;
			};
		}
		classList.remove(styles.opened);
	}, [isOpen]);

	useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);

	return <Element {...props} classNameContainer={Style('container-element', styles, 'select')} withBorder>
		{(inputProps) => <LegacySelectContext.Provider value={{ selected, emptyValue, setSelect, setSelected, setTitle }}>
			<input {...inputProps} type="hidden" value={selected} onInput={handleInput} ref={inputRef} />
			<div className={`${Style('container', styles, 'select')} ${styles.hidden}`} ref={containerRef}
				tabIndex={props.disabled ? -1 : 0} role="combobox" aria-expanded={isOpen} aria-controls={listId}
				aria-disabled={props.disabled || undefined} onBlur={close} onKeyDown={handleKeyDown}>
				<div className={styles.select} onClick={() => isOpen ? close() : open()}>
					<span className={Style('title', styles, 'select')}>{title}</span>
					<Arrow className={Style('arrow', styles, 'select')} />
				</div>
				<ul id={listId} role="listbox" className={Style('select-list', styles, 'select')}>
					{children}
				</ul>
			</div>
		</LegacySelectContext.Provider>}
	</Element>;
});

LegacySelectBase.displayName = 'LegacySelect';

export const LegacySelect = Object.assign(LegacySelectBase, {
	Option: LegacySelectOption,
	Optgroup: LegacySelectOptgroup,
});
