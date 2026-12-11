import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type TextareaHTMLAttributes } from 'react';
import styles from './input.module.scss';

interface AutoTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	maxRows?: number;
}

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const fitHeight = (input: HTMLTextAreaElement) => {
	const overflow = input.style.overflowY;
	input.style.overflowY = 'hidden';
	input.style.blockSize = '0px';
	const borders = input.offsetHeight - input.clientHeight;
	input.style.blockSize = `${input.scrollHeight + borders}px`;
	input.style.overflowY = overflow;
};

export const AutoTextarea = forwardRef<HTMLTextAreaElement, AutoTextareaProps>(({
	rows = 4, maxRows = 12, style, onInput, className, ...props
}, ref) => {
	const element = useRef<HTMLTextAreaElement | null>(null);
	const fallback = useRef(false);
	const minRows = Math.max(1, rows);

	const setRef = useCallback((input: HTMLTextAreaElement | null) => {
		element.current = input;
		if (typeof ref === 'function') return ref(input);
		if (ref) ref.current = input;
	}, [ref]);

	useClientLayoutEffect(() => {
		const input = element.current;
		if (!input || globalThis.CSS?.supports('field-sizing', 'content')) return;

		fallback.current = true;
		const resize = () => fitHeight(input);
		let width = input.offsetWidth;
		const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(() => {
			if (width === input.offsetWidth) return;
			width = input.offsetWidth;
			resize();
		});
		observer?.observe(input);
		const form = input.form;
		let resetTimer = 0;
		const reset = () => {
			window.clearTimeout(resetTimer);
			resetTimer = window.setTimeout(resize, 0);
		};
		form?.addEventListener('reset', reset);

		return () => {
			observer?.disconnect();
			form?.removeEventListener('reset', reset);
			window.clearTimeout(resetTimer);
			fallback.current = false;
		};
	}, [props.form]);

	useClientLayoutEffect(() => {
		if (fallback.current && element.current) fitHeight(element.current);
	});

	return <textarea {...props} rows={minRows} ref={setRef}
		className={[className, styles.autoTextarea].filter(Boolean).join(' ')}
		style={{ ...style, '--textarea-min-rows': minRows, '--textarea-max-rows': Math.max(minRows, maxRows) } as CSSProperties}
		onInput={event => {
			onInput?.(event);
			if (fallback.current) fitHeight(event.currentTarget);
		}} />;
});
