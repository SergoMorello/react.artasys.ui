import { useEffect, useId, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Field, type FieldFeedback } from '../Field/Field';
import { cx } from '../helpers';
import fieldStyles from '../Field/style.module.scss';
import styles from './style.module.scss';

export type Range = readonly [number, number];

export interface RangeSliderProps extends FieldFeedback {
	min: number;
	max: number;
	value: Range;
	onChange: (value: [number, number]) => void;
	step?: number;
	/** Number fields above the track for typing exact bounds. Default: true */
	inputs?: boolean;
	/** Names of the lower and upper bounds, shown with the fields and read by screen readers. */
	fromLabel?: string;
	toLabel?: string;
	/** Text after the numbers, e.g. «₽». */
	unit?: string;
	/** Formats the bounds under the track. */
	format?: (value: number) => string;
	disabled?: boolean;
	className?: string;
	fieldClassName?: string;
	id?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const defaultFormat = (value: number) => value.toLocaleString('ru-RU');

/** Two-thumb slider for a range such as a price: drag either thumb, use arrow keys, or type exact bounds. */
export const RangeSlider = ({
	min, max, value, onChange, step = 1, inputs = true, fromLabel = 'От', toLabel = 'До', unit,
	format = defaultFormat, disabled, label, note, error, full, className, fieldClassName, id,
}: RangeSliderProps) => {
	const generatedId = useId();
	const baseId = id ?? generatedId;
	const [low, high] = [clamp(value[0], min, max), clamp(value[1], min, max)];
	const [drafts, setDrafts] = useState([String(low), String(high)]);

	useEffect(() => setDrafts([String(low), String(high)]), [low, high]);

	const span = max - min || 1;
	const style = {
		'--range-from': `${((low - min) / span) * 100}%`,
		'--range-to': `${((high - min) / span) * 100}%`,
	} as CSSProperties;

	const update = (index: 0 | 1, next: number) => {
		if (!Number.isFinite(next)) return setDrafts([String(low), String(high)]);
		const result: [number, number] = index === 0
			? [clamp(next, min, high), high]
			: [low, clamp(next, low, max)];
		setDrafts(result.map(String));
		if (result[0] !== low || result[1] !== high) onChange(result);
	};

	const commitOnEnter = (index: 0 | 1) => (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key !== 'Enter') return;
		event.preventDefault();
		update(index, Number(drafts[index]));
	};

	const thumbs = [
		{ index: 0 as const, current: low, label: fromLabel },
		{ index: 1 as const, current: high, label: toLabel },
	];

	return <Field label={label} htmlFor={inputs ? `${baseId}-from` : `${baseId}-0`} note={note} error={error} full={full}
		className={fieldClassName}>
		<div className={cx(styles.range, className)} data-disabled={disabled || undefined}>
			{inputs && <div className={styles.inputs}>
				{thumbs.map(({ index, label: boundLabel }) => (
					<label key={index} className={styles.bound}>
						<span className={styles.boundLabel}>{boundLabel}</span>
						<input id={`${baseId}-${index ? 'to' : 'from'}`} className={cx(fieldStyles.control, styles.number)}
							type="text" inputMode="numeric" autoComplete="off" disabled={disabled} value={drafts[index]}
							data-unit={unit ? true : undefined}
							onChange={event => {
								const next = [...drafts];
								next[index] = event.target.value.replace(/[^\d.,-]/g, '');
								setDrafts(next);
							}}
							onBlur={() => update(index, Number(drafts[index].replace(',', '.')))}
							onKeyDown={commitOnEnter(index)} />
						{unit && <span className={styles.unit}>{unit}</span>}
					</label>
				))}
			</div>}
			<div className={styles.track} style={style}>
				<span className={styles.rail} aria-hidden="true" />
				<span className={styles.fill} aria-hidden="true" />
				{thumbs.map(({ index, current, label: boundLabel }) => (
					<input key={index} id={`${baseId}-${index}`} className={styles.thumb} type="range"
						min={min} max={max} step={step} value={current} disabled={disabled}
						aria-label={boundLabel} aria-valuetext={`${format(current)}${unit ? ` ${unit}` : ''}`}
						// The lower thumb stays reachable when both meet at the upper end
						data-front={index === 0 && low >= max - step ? true : undefined}
						onChange={event => update(index, Number(event.target.value))} />
				))}
			</div>
			<div className={styles.scale} aria-hidden="true">
				<span>{format(min)}</span>
				<span>{format(max)}</span>
			</div>
		</div>
	</Field>;
};
