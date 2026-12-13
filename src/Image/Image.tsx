import { forwardRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode, type ForwardedRef } from "react";
import { thumbHashToApproximateAspectRatio, thumbHashToDataURL } from "thumbhash";
import styles from "./style.module.scss";

export type ImageProps = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'> & {
	source: string;
	alt: string;
	thumbhash?: string | null;
	fallback?: ReactNode;
	cover?: boolean;
	frameClassName?: string;
};

const decodePlaceholder = (thumbhash: string | null) => {
	if (!thumbhash) return null;

	try {
		const bytes = Uint8Array.from(atob(thumbhash.replace(/-/g, '+').replace(/_/g, '/')), character => character.charCodeAt(0));
		if (bytes.length < 5) return null;

		const ratio = thumbHashToApproximateAspectRatio(bytes);
		if (!Number.isFinite(ratio) || ratio <= 0) return null;

		return { url: thumbHashToDataURL(bytes), ratio };
	} catch {
		return null;
	}
};

const useImageLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Картинка, загрузившаяся быстрее, — обычно из кэша браузера — показывается сразу, без thumbhash и
 * без перехода от него: иначе при каждом открытии страницы готовая картинка мелькала бы размытой.
 * Столько же ждёт и CSS, прежде чем показать thumbhash (.placeholder).
 */
const QUICK_LOAD_MS = 150;

const ImageContent = ({
	source, thumbhash = null, fallback, className, frameClassName, cover, hidden, onLoad, onError, imageRef, ...props
}: ImageProps & { imageRef: ForwardedRef<HTMLImageElement> }) => {
	const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
	const [faded, setFaded] = useState(false);
	const placeholder = useMemo(() => decodePlaceholder(thumbhash), [thumbhash]);
	const image = useRef<HTMLImageElement | null>(null);
	const mountedAt = useRef(0);

	const attachImage = useCallback((element: HTMLImageElement | null) => {
		image.current = element;
		if (typeof imageRef === 'function') return imageRef(element);
		if (imageRef) imageRef.current = element;
	}, [imageRef]);

	useImageLayoutEffect(() => {
		mountedAt.current = performance.now();
		if (image.current?.complete) {
			setStatus(image.current.naturalWidth > 0 ? 'ready' : 'error');
			setFaded(true);
		}
	}, []);

	if (status === 'error' && fallback !== undefined) {
		return <span className={frameClassName} role={props.alt ? 'img' : undefined}
			aria-label={props.alt || undefined} hidden={hidden}>{fallback}</span>;
	}

	const proportional = !cover && placeholder && props.width === undefined && props.height === undefined;
	const style = proportional
		? { '--ui-image-aspect-ratio': placeholder.ratio } as CSSProperties
		: undefined;
	const showPlaceholder = placeholder && status !== 'error' && !faded;
	const showFallback = status === 'loading' && !placeholder && fallback !== undefined;

	return (
		<span className={[styles.frame, proportional && styles.proportional, cover && styles.cover, frameClassName].filter(Boolean).join(' ')}
			data-image-state={status} data-image-fallback={showFallback || undefined} hidden={hidden} style={style}>
			{showPlaceholder && <span
				aria-hidden="true"
				className={styles.placeholder}
				style={{ backgroundImage: `url("${placeholder.url}")` }}
				onTransitionEnd={event => {
					if (event.target === event.currentTarget && event.propertyName === 'opacity') setFaded(true);
				}}
			/>}
			{showFallback && <span className={styles.fallback} aria-hidden="true">{fallback}</span>}
			<img
				decoding="async"
				{...props}
				src={source}
				ref={attachImage}
				className={className ? `${styles.content} ${className}` : styles.content}
				onLoad={event => {
					if (performance.now() - mountedAt.current < QUICK_LOAD_MS) setFaded(true);
					setStatus('ready');
					onLoad?.(event);
				}}
				onError={event => {
					setStatus('error');
					onError?.(event);
				}}
			/>
		</span>
	);
};

export const Image = forwardRef<HTMLImageElement, ImageProps>((props, ref) => (
	<ImageContent key={JSON.stringify([props.source, props.srcSet, props.sizes])} {...props} imageRef={ref} />
));
