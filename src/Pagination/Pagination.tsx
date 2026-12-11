import type { ReactNode } from 'react';
import type { NavigationLink } from '../ui-types';
import styles from './style.module.scss';

export interface PageLink {
	id: string | number;
	label: ReactNode;
	href?: string | null;
	current?: boolean;
	ariaLabel?: string;
	kind?: 'page' | 'arrow' | 'ellipsis';
}

export interface PaginationProps {
	label: string;
	links: readonly PageLink[];
	summary?: ReactNode;
	linkComponent?: NavigationLink;
	className?: string;
}

export const Pagination = ({
	label, links, summary, linkComponent: Link = 'a', className,
}: PaginationProps) => (links.length > 0 || summary != null) ? (
	<div className={[styles.pagination, className].filter(Boolean).join(' ')}>
		{summary && <span className={styles.summary}>{summary}</span>}
		{links.length > 0 && <nav className={styles.pages} aria-label={label}>
			{links.map(({ id, label, href, current, ariaLabel, kind }) => {
				if (kind === 'ellipsis') {
					return <span key={id} className={styles.ellipsis} aria-hidden="true">{label}</span>;
				}

				const itemProps = { className: styles.item, 'data-kind': kind, 'aria-label': ariaLabel };
				return href && !current
					? <Link key={id} href={href} {...itemProps}>{label}</Link>
					: <span key={id} {...itemProps} aria-current={current ? 'page' : undefined}
						aria-disabled={current ? undefined : true}>{label}</span>;
			})}
		</nav>}
	</div>
) : null;
