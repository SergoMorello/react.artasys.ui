import { useId, type ReactNode } from 'react';
import { Badge } from '../Badge/Badge';
import styles from './style.module.scss';

export interface QuotaProps {
	used: number;
	total: number;
	label: string;
	formatValue: (amount: number) => ReactNode;
	formatPercent?: (percent: number) => ReactNode;
	totalLabel?: ReactNode;
	usedLabel?: string;
	availableLabel?: string;
	note?: ReactNode;
	compact?: boolean;
	className?: string;
}

export const Quota = ({
	used, total, label, formatValue, formatPercent = percent => `${percent.toFixed(1)}%`,
	totalLabel, usedLabel, availableLabel, note, compact, className,
}: QuotaProps) => {
	const headingId = useId();
	const amount = Number.isFinite(used) ? Math.max(0, used) : 0;
	const limit = Number.isFinite(total) ? Math.max(0, total) : 0;
	const percentage = limit ? (amount / limit) * 100 : undefined;
	const fill = Math.min(100, percentage ?? 0);
	const usedValue = formatValue(amount);
	const totalValue = formatValue(limit);

	return <section aria-labelledby={headingId} className={[styles.quota, compact && styles.compact, className].filter(Boolean).join(' ')}>
		<div className={styles.header}>
			<h3 className={styles.title} id={headingId}>{label}</h3>
			{percentage !== undefined && <Badge tone="info" className={styles.percentage}>{formatPercent(percentage)}</Badge>}
		</div>
		<div className={styles.numbers}>
			<strong>{usedValue}</strong>
			<span>{totalLabel && <>{totalLabel}{' '}</>}{totalValue}</span>
		</div>
		<div className={styles.track} role="meter" aria-labelledby={headingId}
			aria-valuemin={0} aria-valuemax={limit || 1} aria-valuenow={Math.min(amount, limit)}>
			<div className={styles.fill} style={{ inlineSize: `${fill}%` }} />
		</div>
		{(usedLabel || availableLabel) && <div className={styles.details}>
			{usedLabel && <span>{usedLabel} <strong>{usedValue}</strong></span>}
			{availableLabel && <span>{availableLabel} <strong>{formatValue(Math.max(0, limit - amount))}</strong></span>}
		</div>}
		{note && <p className={styles.note}>{note}</p>}
	</section>;
};
