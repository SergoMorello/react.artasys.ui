import {
	forwardRef,
	useState,
	ChangeEvent,
	useEffect,
	type HTMLInputTypeAttribute
} from "react";
import { Element, type ElementProps } from "../Form/Element/Element";
import type { UIComponent } from "../ui-types";
import styles from "./styles.module.scss";


export interface LegacyInputProps extends UIComponent<ElementProps<HTMLInputElement>> {
	onChangeText?: (text: string) => void;
	type?: HTMLInputTypeAttribute;
	wait?: boolean;
	children?: React.ReactNode;
	disabled?: boolean;
	value?: string;
}

/** Legacy input with `formvalue` and `onChangeText`. New code uses `Input`. */
export const LegacyInput = forwardRef<HTMLInputElement, LegacyInputProps>(({
	onChange,
	onInput,
	onChangeText,
	wait,
	disabled,
	formvalue,
	children: _children,
	brand: _brand,
	...props
}, ref) => {
	const [currentValue, setCurrentValue] = useState('');

	const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
		if (typeof onChange === 'function') {
			onChange(e);
		}

		if (typeof onChangeText === 'function') {
			onChangeText(e.target.value);
		}
	};

	const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
		if (disabled || wait) return;
		if (typeof onInput === 'function') {
			onInput(e);
		}
		setCurrentValue(e.target.value);
	};

	useEffect(() => {
		const value = props.value ?? formvalue;
		setCurrentValue(value ? String(value) : '');
	}, [props.value, formvalue]);

	return(<Element
		{...props}
		wait={wait}
		classNameContainerElement={styles['container']}
		withBorder
	>
		{ (props) => 
			<input
			{...props}
			placeholder=""
			onChange={handleChange}
			disabled={disabled || wait}
			value={wait ? '' : currentValue}
			onInput={handleInput}
			ref={ref}
		/> }
	</Element>);
});

LegacyInput.displayName = 'LegacyInput';
