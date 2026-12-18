import { forwardRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode, type ForwardedRef } from "react";
import { thumbHashToApproximateAspectRatio, thumbHashToDataURL } from "thumbhash";
import styles from "./style.module.scss";

/**
 * A picture as the projects' API objects (API/objects/Image) give it: the address without a size, the file's
 * extension when the server knows it, the download of the original and the ThumbHash shown while it loads.
 */
export type ImageSource = {
	/** null: the picture has no address yet, and the Image shows its fallback. */
	content_route: string | null;
	extension?: string | null;
	download_route?: string | null;
	thumbhash?: string | null;
	/**
	 * The size the picture is asked for when the Image has no `size` of its own; else DEFAULT_IMAGE_SIZE. Not `size`:
	 * the objects keep the file's bytes there.
	 */
	default_size?: number | null;
};

/** The size a picture given as an ImageSource is asked for without `size` here or in it. */
export const DEFAULT_IMAGE_SIZE = 512;

export type ImageProps = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'> & {
	/** An address, shown as it is, or a picture, asked for in the size of `size`. */
	source: string | ImageSource;
	/** Px of the preview of an ImageSource, added to its address as `?size=`; an address given as a string ignores it. */
	size?: number;
	alt: string;
	/** The placeholder while the picture loads; an ImageSource gives its own. */
	thumbhash?: string | null;
	fallback?: ReactNode;
	cover?: boolean;
	frameClassName?: string;
};

const ABSOLUTE = /^[a-z][a-z\d+.-]*:/i;

/**
 * The address of a picture of this size: `{content_route}.{extension}?size={size}`, without `size` its `default_size`
 * or DEFAULT_IMAGE_SIZE. The extension is added only when the path has none yet, so a file on a public disk keeps its
 * own. An address given as a string stays as it is: a placeholder or a local file takes no size.
 */
export function imageSourceUrl(source: string | (ImageSource & { content_route: string }), size?: number): string;
export function imageSourceUrl(source: string | ImageSource, size?: number): string | null;
export function imageSourceUrl(source: string | ImageSource, size?: number): string | null {
	if (typeof source === 'string') return source;
	const route = source.content_route;
	if (route === null) return null;
	const wanted = size ?? source.default_size ?? DEFAULT_IMAGE_SIZE;
	const extension = source.extension?.replace(/^\./, '');

	const url = new URL(route, 'http://localhost');
	if (extension && !/\.[^/.]+$/.test(url.pathname)) url.pathname += `.${extension}`;
	url.searchParams.set('size', String(Math.max(1, Math.round(wanted))));

	if (ABSOLUTE.test(route)) return url.toString();
	return route.startsWith('/') ? `${url.pathname}${url.search}${url.hash}` : `${url.pathname.slice(1)}${url.search}${url.hash}`;
}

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
	source, size, thumbhash: ownThumbhash, fallback, className, frameClassName, cover, hidden, onLoad, onError, imageRef, ...props
}: ImageProps & { imageRef: ForwardedRef<HTMLImageElement> }) => {
	const thumbhash = ownThumbhash ?? (typeof source === 'string' ? null : source.thumbhash ?? null);
	const src = imageSourceUrl(source, size);
	const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(src === null ? 'error' : 'loading');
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
				src={src ?? undefined}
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
	<ImageContent key={JSON.stringify([imageSourceUrl(props.source, props.size), props.srcSet, props.sizes])} {...props} imageRef={ref} />
));
