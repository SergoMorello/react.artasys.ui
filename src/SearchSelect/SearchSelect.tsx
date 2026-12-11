import { forwardRef, useEffect, useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Field, fieldDescription, type FieldFeedback } from '../Field/Field';
import fieldStyles from '../Field/style.module.scss';
import styles from './style.module.scss';

export interface SearchSelectOption {
	value: string;
	label: ReactNode;
}

export interface SearchSelectProps extends FieldFeedback {
	id?: string;
	label: ReactNode;
	placeholder?: string;
	maxLength?: number;
	query: string;
	options: readonly SearchSelectOption[];
	onSearch: (query: string) => void;
	onSelect: (value: string) => void;
	onBlur?: () => void;
	status?: ReactNode;
	disabled?: boolean;
}

export const SearchSelect = forwardRef<HTMLInputElement, SearchSelectProps>(({
	id, label, placeholder, maxLength, query, options, onSearch, onSelect, onBlur, status, disabled, error, note, full,
}, ref) => {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const listId = `${inputId}-options`;
	const [expanded, setExpanded] = useState(false);
	const [activeIndex, setActiveIndex] = useState(-1);
	const open = expanded && !disabled;
	const active = open ? options[activeIndex] : undefined;
	const activeId = active ? `${listId}-${activeIndex}` : undefined;

	useEffect(() => {
		if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
	}, [activeId]);

	const close = () => {
		setExpanded(false);
		setActiveIndex(-1);
	};

	const select = (value: string) => {
		onSelect(value);
		onSearch('');
		close();
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.nativeEvent.isComposing) return;
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			setExpanded(true);
			setActiveIndex(index => {
				if (!options.length) return -1;
				if (event.key === 'ArrowDown') return Math.min(index + 1, options.length - 1);
				return index < 0 ? options.length - 1 : Math.max(index - 1, 0);
			});
		} else if (event.key === 'Escape' && open) {
			event.preventDefault();
			close();
		} else if (event.key === 'Enter' && open) {
			event.preventDefault();
			if (active) select(active.value);
		}
	};

	return (
		<Field htmlFor={inputId} label={<span id={`${inputId}-label`}>{label}</span>} full={full} error={error} note={note}>
			<div className={styles.container}>
				<input id={inputId} ref={ref} type="text" role="combobox" autoComplete="off"
					className={fieldStyles.control} value={query} placeholder={placeholder} maxLength={maxLength} disabled={disabled}
					aria-autocomplete="list" aria-expanded={open} aria-controls={open ? listId : undefined}
					aria-activedescendant={activeId} aria-invalid={error ? true : undefined}
					aria-describedby={fieldDescription(inputId, note, error)}
					onFocus={() => setExpanded(true)} onClick={() => setExpanded(true)}
					onBlur={() => { close(); onBlur?.(); }} onKeyDown={handleKeyDown}
					onChange={event => {
						setExpanded(true);
						setActiveIndex(-1);
						onSearch(event.target.value);
					}} />
				{open && <div className={styles.popup}>
					<ul id={listId} role="listbox" aria-labelledby={`${inputId}-label`} className={styles.options}>
						{options.map((option, index) => (
							<li key={option.value} id={`${listId}-${index}`} role="option" aria-selected={index === activeIndex}
								onMouseDown={event => event.preventDefault()} onClick={() => select(option.value)}>
								{option.label}
							</li>
						))}
					</ul>
					{status && <div role="status" className={styles.status}>{status}</div>}
				</div>}
			</div>
		</Field>
	);
});
