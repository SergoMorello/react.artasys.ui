import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import type { NavigationLink } from '../ui-types';
import { Button } from '../Button/Button';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../helpers';
import styles from './style.module.scss';

export interface InfiniteListProps extends HTMLAttributes<HTMLElement> {
	/** The list element: `ul`/`ol` for items in `li`, `div` for anything else. */
	as?: 'ul' | 'ol' | 'div';
	/** The items loaded so far, in order. */
	children?: ReactNode;
	/** The server has another page after the loaded ones (a next cursor). */
	hasMore: boolean;
	/** The next page is on its way. */
	loading?: boolean;
	/** Asks for the next page; called again only after `loading` has gone back to false. */
	onLoadMore: () => void;
	/**
	 * The next page's own address (`?cursor=…`): shown as a link while the page is rendered on the server and before
	 * scripts run, so search engines and visitors without JavaScript can go on.
	 */
	nextHref?: string | null;
	/** Router link for `nextHref`, e.g. Inertia `Link`; `<a>` by default. */
	linkComponent?: NavigationLink;
	/** Loads the next page as the end of the list comes near; false: only by the button. */
	auto?: boolean;
	/** How far before the end loading starts, as IntersectionObserver `rootMargin`. */
	rootMargin?: string;
	/** Items loaded and in all: shown as "`loaded` из `total`" with a bar of the part seen. */
	loaded?: number;
	total?: number;
	/** Why the last page did not come; shows it with a retry button. */
	error?: ReactNode;
	labels?: Partial<InfiniteListLabels>;
	footerClassName?: string;
}

export interface InfiniteListLabels {
	more: ReactNode;
	next: ReactNode;
	retry: ReactNode;
	loading: string;
	/** "Показано 120 из 2005". */
	count: (loaded: number, total: number) => string;
}

const defaultLabels: InfiniteListLabels = {
	more: 'Показать ещё',
	next: 'Следующая страница',
	retry: 'Повторить',
	loading: 'Загружаем…',
	count: (loaded, total) => `Показано ${loaded.toLocaleString('ru-RU')} из ${total.toLocaleString('ru-RU')}`,
};

/** True after hydration: the server and the first client render show the same thing (the next page's link). */
const useHydrated = () => {
	const [hydrated, setHydrated] = useState(false);
	useEffect(() => setHydrated(true), []);
	return hydrated;
};

/**
 * A list read page by page with a cursor: the next page comes as the end scrolls into view (or by the button),
 * the items render in the app's own markup, and on the server a plain link leads to the next page. Not virtualized:
 * for long lists of one-size rows use a virtual list and keep this for its server-rendered fallback.
 */
export const InfiniteList = ({
	as: List = 'div', children, hasMore, loading = false, onLoadMore, nextHref, linkComponent: Link = 'a',
	auto = true, rootMargin = '600px 0px', loaded, total, error, labels: labelOverrides, footerClassName, className, ...props
}: InfiniteListProps) => {
	const labels = { ...defaultLabels, ...labelOverrides };
	const hydrated = useHydrated();
	const sentinel = useRef<HTMLDivElement>(null);
	const latest = useRef(onLoadMore);
	latest.current = onLoadMore;
	const observing = auto && hydrated && hasMore && !loading && !error && typeof IntersectionObserver !== 'undefined';

	useEffect(() => {
		const target = sentinel.current;
		if (!observing || !target) return;
		const observer = new IntersectionObserver(entries => {
			if (entries.some(entry => entry.isIntersecting)) latest.current();
		}, { rootMargin });
		observer.observe(target);
		// A new observer per page: a short page that leaves the end in view loads the next one too.
		return () => observer.disconnect();
	}, [observing, rootMargin]);

	const counted = typeof loaded === 'number' && typeof total === 'number' && total > 0;
	const share = counted ? Math.min(1, loaded / total) : 0;
	const showButton = hydrated && hasMore && !loading && !error && !observing;

	return (
		<>
			<List {...props} className={className}>{children}</List>
			<div className={cx(styles.footer, footerClassName)} data-state={error ? 'error' : loading ? 'loading' : hasMore ? 'more' : 'done'}>
				{hasMore && <div ref={sentinel} className={styles.sentinel} aria-hidden="true" />}

				{counted && (hasMore || loaded > 0) && <div className={styles.progress}>
					<span className={styles.count}>{labels.count(loaded, total)}</span>
					<span className={styles.track} aria-hidden="true">
						<span className={styles.bar} style={{ inlineSize: `${share * 100}%` }} />
					</span>
				</div>}

				<div className={styles.status} role="status" aria-live="polite">
					{loading && <span className={styles.loading}><Spinner size="small" />{labels.loading}</span>}
				</div>

				{error && <div className={styles.error}>
					<span>{error}</span>
					<Button variant="secondary" size="small" onClick={() => latest.current()}>{labels.retry}</Button>
				</div>}

				{showButton && <Button variant="secondary" size="small" onClick={() => latest.current()}>{labels.more}</Button>}

				{!hydrated && hasMore && nextHref && <Link href={nextHref} className={styles.next}>{labels.next}</Link>}
			</div>
		</>
	);
};
