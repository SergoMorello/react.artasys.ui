import { Children, useCallback, useEffect, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../helpers';
import styles from './style.module.scss';

export interface CarouselProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	children?: ReactNode;
	/** Index of the shown slide; pair it with `onIndexChange` or take both from `useCarousel`. */
	index: number;
	onIndexChange: (index: number) => void;
	/** Shown in place of slides when there are none. */
	fallback?: ReactNode;
	/** Accessible name, e.g. «Фотографии товара». */
	label?: string;
	/** Hovering a marker shows its slide: lets a product card be scrubbed with the pointer. */
	previewOnHover?: boolean;
	/** Previous / next buttons at the sides. */
	arrows?: boolean;
	slideLabel?: (index: number, count: number) => string;
}

const defaultSlideLabel = (index: number, count: number) => `Изображение ${index + 1} из ${count}`;

/**
 * Slides in a native scroll-snap strip: swipe, scroll, markers or arrows.
 * Clicks on the controls stay inside, so the carousel can sit in a link card.
 */
export const Carousel = ({
	children, index, onIndexChange, fallback, label = 'Изображения', previewOnHover, arrows,
	slideLabel = defaultSlideLabel, className, ...props
}: CarouselProps) => {
	const strip = useRef<HTMLDivElement>(null);
	const scrolledByUser = useRef(false);
	const indexRef = useRef(index);
	const slides = Children.toArray(children);
	const count = slides.length;
	const current = count ? Math.min(Math.max(index, 0), count - 1) : 0;

	indexRef.current = current;

	useEffect(() => {
		const element = strip.current;
		if (!element || scrolledByUser.current) return;
		const left = current * element.offsetWidth;
		if (Math.abs(element.scrollLeft - left) > 4) element.scrollTo({ left, behavior: 'smooth' });
	}, [current]);

	const handleScroll = useCallback(() => {
		const element = strip.current;
		if (!element || !element.offsetWidth) return;
		const next = Math.round(element.scrollLeft / element.offsetWidth);
		if (next === indexRef.current) return;
		scrolledByUser.current = true;
		onIndexChange(next);
		window.setTimeout(() => { scrolledByUser.current = false; }, 120);
	}, [onIndexChange]);

	const go = (next: number) => onIndexChange((next + count) % count);

	const stay = (event: { preventDefault(): void; stopPropagation(): void }) => {
		event.preventDefault();
		event.stopPropagation();
	};

	const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
		if (count < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
		stay(event);
		go(current + (event.key === 'ArrowRight' ? 1 : -1));
	};

	return <div {...props} className={cx(styles.carousel, className)} role="region" aria-roledescription="карусель"
		aria-label={label} onKeyDown={handleKey}>
		<div className={styles.strip} ref={strip} onScroll={handleScroll}>
			{count ? slides.map((slide, position) => (
				<div key={position} className={styles.slide} role="group" aria-roledescription="слайд"
					aria-label={slideLabel(position, count)} aria-hidden={position !== current || undefined}>
					{slide}
				</div>
			)) : <div className={styles.slide}>{fallback}</div>}
		</div>
		{count > 1 && arrows && <>
			<button type="button" className={cx(styles.arrow, styles.previous)} aria-label="Предыдущее"
				onClick={event => { stay(event); go(current - 1); }}>
				<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
			</button>
			<button type="button" className={cx(styles.arrow, styles.next)} aria-label="Следующее"
				onClick={event => { stay(event); go(current + 1); }}>
				<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
			</button>
		</>}
		{count > 1 && <div className={styles.markers}>
			{slides.map((_, position) => (
				<button key={position} type="button" className={styles.marker}
					aria-label={slideLabel(position, count)} aria-current={position === current || undefined}
					onMouseEnter={previewOnHover ? () => onIndexChange(position) : undefined}
					onClick={event => { stay(event); onIndexChange(position); }} />
			))}
		</div>}
	</div>;
};
