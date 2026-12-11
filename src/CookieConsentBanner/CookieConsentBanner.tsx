import { useId, type ReactNode } from 'react';
import { Button } from '../Button/Button';
import styles from './style.module.scss';

export interface CookieConsentBannerProps {
	open: boolean;
	title: ReactNode;
	children: ReactNode;
	icon?: ReactNode;
	acceptText?: string;
	declineText?: string;
	onDecision: (accepted: boolean) => void;
}

export const CookieConsentBanner = ({
	open, title, children, icon, acceptText = 'Принять', declineText = 'Отклонить', onDecision,
}: CookieConsentBannerProps) => {
	const id = useId();
	if (!open) return null;

	return <section aria-labelledby={id} className={styles.banner}>
		{icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
		<div className={styles.copy}>
			<strong id={id}>{title}</strong>
			<div>{children}</div>
		</div>
		<div className={styles.actions}>
			<Button type="button" size="small" variant="secondary" onClick={() => onDecision(false)}>{declineText}</Button>
			<Button type="button" size="small" variant="primary" onClick={() => onDecision(true)}>{acceptText}</Button>
		</div>
	</section>;
};
