import { useEffect, type MouseEvent } from 'react';
import Modal from 'react-hoc-modal';
import { Carousel } from '../Carousel/Carousel';
import { useCarousel } from '../Carousel/useCarousel';
import { Image } from '../Image/Image';
import type { ImageViewerData } from './types';
import styles from './style.module.scss';

/**
 * Pictures on the whole screen: a dark background, each picture whole in the window, the caption and the counter
 * above, arrows at the sides (swipe on a phone), ← → anywhere; Escape, the cross or a click beside the picture closes.
 */
export const ImageViewerContent = () => {
	const { state, hide } = Modal.useModal<ImageViewerData>();
	const images = state?.images ?? [];
	const { index, setIndex, next, previous } = useCarousel(images, state?.index);
	const count = images.length;
	const title = state?.title ?? images[index]?.caption ?? undefined;

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'ArrowRight') next();
			if (event.key === 'ArrowLeft') previous();
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [next, previous]);

	const closeOutside = (event: MouseEvent) => {
		if (!(event.target as HTMLElement).closest('img, button')) hide();
	};

	return <div className={styles.viewer}>
		<div className={styles.bar}>
			<p className={styles.title}>{title}</p>
			{count > 1 && <p className={styles.counter} aria-live="polite">{index + 1} из {count}</p>}
			<button type="button" className={styles.button} onClick={hide} aria-label="Закрыть просмотр">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
			</button>
		</div>
		<div className={styles.stage} onClick={closeOutside}>
			<Carousel className={styles.carousel} index={index} onIndexChange={setIndex}
				label={title ? `Фото: ${title}` : 'Фото'} slideLabel={(slide, total) => `Фото ${slide + 1} из ${total}`}>
				{images.map((image, position) => (
					<Image key={position} source={image.src} alt={image.alt ?? image.caption ?? state?.title ?? ''}
						loading={Math.abs(position - index) > 1 ? 'lazy' : undefined} decoding="async"
						frameClassName={styles.image} />
				))}
			</Carousel>
			{count > 1 && <>
				<button type="button" className={`${styles.button} ${styles.arrow} ${styles.previous}`} onClick={previous}
					aria-label="Предыдущее фото">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
				</button>
				<button type="button" className={`${styles.button} ${styles.arrow} ${styles.next}`} onClick={next}
					aria-label="Следующее фото">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
				</button>
			</>}
		</div>
	</div>;
};
