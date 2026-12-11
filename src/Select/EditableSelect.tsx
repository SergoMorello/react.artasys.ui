import { forwardRef, useId, useImperativeHandle, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Field, fieldDescription, type FieldFeedback } from '../Field/Field';
import fieldStyles from '../Field/style.module.scss';
import { useLayoutEffect } from '../helpers';
import styles from './picker.module.scss';

export interface EditableSelectOption {
	value: string;
	label: string;
	content?: ReactNode;
}

export interface EditableSelectProps extends FieldFeedback {
	id?: string;
	name?: string;
	value: string;
	options: readonly EditableSelectOption[];
	onChange: (value: string, option?: EditableSelectOption) => void;
	onBlur?: () => void;
	onDismiss?: () => void;
	selectedValue?: string;
	filterOptions?: boolean;
	emptyMessage?: ReactNode;
	openLabel?: string;
	closeLabel?: string;
	placeholder?: string;
	maxLength?: number;
	disabled?: boolean;
	readOnly?: boolean;
}

export const EditableSelect = forwardRef<HTMLInputElement, EditableSelectProps>(({
	id, name, label, value, options, onChange, onBlur, onDismiss, selectedValue, filterOptions = true,
	emptyMessage = 'No matches', openLabel = 'Open options', closeLabel = 'Close options',
	placeholder, maxLength, disabled, readOnly, note, error, full,
}, ref) => {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const listId = `${inputId}-options`;
	const wrapper = useRef<HTMLDivElement>(null);
	const input = useRef<HTMLInputElement>(null);
	const menu = useRef<HTMLDivElement>(null);
	const composing = useRef(false);
	const [expanded, setExpanded] = useState(false);
	const [activeIndex, setActiveIndex] = useState(-1);
	const [query, setQuery] = useState('');
	const open = expanded && !disabled && !readOnly;
	const search = query.trim().toLocaleLowerCase();
	const matches = filterOptions && search ? options.filter(option => option.label.toLocaleLowerCase().includes(search)) : options;
	const active = open ? matches[activeIndex] : undefined;
	const activeId = active ? `${listId}-${activeIndex}` : undefined;

	useImperativeHandle(ref, () => input.current!, []);

	const close = () => {
		setExpanded(false);
		setActiveIndex(-1);
		setQuery('');
	};

	useLayoutEffect(() => {
		const panel = menu.current;
		const anchor = wrapper.current;
		if (!open || !panel || !anchor || !panel.showPopover) return;

		panel.showPopover();
		const viewport = window.visualViewport;
		const position = () => {
			const rect = anchor.getBoundingClientRect();
			const top = viewport?.offsetTop ?? 0;
			const bottom = top + (viewport?.height ?? window.innerHeight);
			if (rect.bottom <= top || rect.top >= bottom) {
				close();
				return;
			}

			const gap = 6;
			const below = bottom - rect.bottom - gap * 2;
			const above = rect.top - top - gap * 2;
			panel.style.width = `${rect.width}px`;
			panel.style.left = `${rect.left}px`;
			const opensUp = below < Math.min(320, panel.scrollHeight + 2) && above > below;
			panel.style.maxHeight = `${Math.max(0, Math.min(320, opensUp ? above : below))}px`;
			panel.style.top = `${opensUp ? rect.top - gap - panel.offsetHeight : rect.bottom + gap}px`;
		};

		position();
		const resize = new ResizeObserver(position);
		resize.observe(anchor);
		const content = panel.firstElementChild;
		if (content) resize.observe(content);
		window.addEventListener('resize', position);
		window.addEventListener('scroll', position, true);
		viewport?.addEventListener('resize', position);
		viewport?.addEventListener('scroll', position);
		return () => {
			resize.disconnect();
			panel.hidePopover();
			window.removeEventListener('resize', position);
			window.removeEventListener('scroll', position, true);
			viewport?.removeEventListener('resize', position);
			viewport?.removeEventListener('scroll', position);
		};
	}, [open]);

	useLayoutEffect(() => {
		if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
	}, [activeId, active?.value]);

	const choose = (option: EditableSelectOption) => {
		onChange(option.label, option);
		close();
	};

	const changeText = (text: string) => {
		onChange(text);
		if (composing.current) return;
		setQuery(text);
		setActiveIndex(-1);
		setExpanded(true);
	};

	const dismiss = () => {
		close();
		onDismiss?.();
	};

	const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (disabled || readOnly || composing.current || event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.shiftKey) return;

		if (event.key === 'Escape' && open) {
			event.preventDefault();
			event.stopPropagation();
			dismiss();
		} else if (event.key === 'Enter' && open) {
			event.preventDefault();
			if (active) choose(active);
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			setExpanded(true);
			if (!matches.length) return;
			setActiveIndex(event.key === 'ArrowDown'
				? (active ? activeIndex + 1 : 0) % matches.length
				: (active ? activeIndex - 1 + matches.length : matches.length - 1) % matches.length);
		}
	};

	return (
		<Field htmlFor={inputId} label={label && <span id={`${inputId}-label`}>{label}</span>} full={full} note={note} error={error}>
			<div className={styles.picker} ref={wrapper} data-open={open || undefined}>
				<input ref={input} id={inputId} name={name} type="text" className={`${fieldStyles.control} ${styles.input}`}
					role="combobox" aria-label={label ? undefined : placeholder} aria-autocomplete="list"
					aria-expanded={open} aria-controls={open ? listId : undefined} aria-activedescendant={activeId}
					aria-describedby={fieldDescription(inputId, note, error)} aria-invalid={error ? true : undefined}
					autoComplete="off" value={value} placeholder={placeholder} maxLength={maxLength}
					disabled={disabled} readOnly={readOnly} onBlur={() => { close(); onBlur?.(); }} onClick={() => setExpanded(true)}
					onKeyDown={keyDown} onChange={event => changeText(event.target.value)}
					onCompositionStart={() => { composing.current = true; }}
					onCompositionEnd={event => {
						composing.current = false;
						changeText(event.currentTarget.value);
					}} />
				<button type="button" className={styles.toggle} tabIndex={-1} disabled={disabled || readOnly}
					aria-label={open ? closeLabel : openLabel} onMouseDown={event => event.preventDefault()}
					onClick={() => {
						input.current?.focus();
						if (open) dismiss();
						else setExpanded(true);
					}} />
				{open && (
					<div className={styles.menu} ref={menu} {...{ popover: 'manual' }}>
						<div>
							<ul className={styles.options} id={listId} role="listbox" data-has-selection={selectedValue !== undefined || undefined}
								aria-labelledby={label ? `${inputId}-label` : undefined} aria-label={label ? undefined : placeholder ?? 'Options'}>
								{matches.map((option, index) => (
									<li className={styles.option} key={option.value} id={`${listId}-${index}`} role="option"
										aria-selected={option.value === selectedValue} data-active={index === activeIndex || undefined}
										onMouseDown={event => event.preventDefault()} onClick={() => choose(option)}>
										{selectedValue !== undefined && <span className={styles.check} aria-hidden="true" />}
										<span>{option.content ?? option.label}</span>
									</li>
								))}
							</ul>
							{!matches.length && emptyMessage && <div className={styles.status} role="status">{emptyMessage}</div>}
						</div>
					</div>
				)}
			</div>
		</Field>
	);
});
