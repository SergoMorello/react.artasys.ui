import { useId, type HTMLAttributes, type ReactNode } from 'react';
import styles from './style.module.scss';

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
	title: ReactNode;
	description?: ReactNode;
	back?: ReactNode;
	actions?: ReactNode;
}

export const PageHeader = ({ title, description, back, actions, children, className, ...props }: PageHeaderProps) => (
	<header {...props} className={[styles.header, className].filter(Boolean).join(' ')}>
		{back && <div>{back}</div>}
		<div className={styles.row}>
			<div className={styles.heading}>
				<h1>{title}</h1>
				{description && <div className={styles.description}>{description}</div>}
			</div>
			{actions && <div className={styles.actions}>{actions}</div>}
		</div>
		{children}
	</header>
);

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
	title: ReactNode;
	icon?: ReactNode;
	actions?: ReactNode;
}

export const Panel = ({ title, icon, actions, className, children, ...props }: PanelProps) => {
	const titleId = useId();
	return <section {...props} aria-labelledby={props['aria-labelledby'] ?? (props['aria-label'] ? undefined : titleId)}
		className={[styles.panel, className].filter(Boolean).join(' ')}>
		<div className={styles.row}>
			<div className={styles.panelHeading}>
				{icon && <span aria-hidden="true">{icon}</span>}
				<h2 id={titleId}>{title}</h2>
			</div>
			{actions && <div className={styles.actions}>{actions}</div>}
		</div>
		{children}
	</section>;
};

export interface DetailsProps extends HTMLAttributes<HTMLDListElement> {
	rows: readonly { id: string | number; label: ReactNode; value?: ReactNode }[];
	empty?: ReactNode;
}

export const Details = ({ rows, empty, className, ...props }: DetailsProps) => (
	<dl {...props} className={[styles.details, className].filter(Boolean).join(' ')}>
		{rows.map(({ id, label, value }) => <div key={id}><dt>{label}</dt><dd>{value ?? empty}</dd></div>)}
	</dl>
);
