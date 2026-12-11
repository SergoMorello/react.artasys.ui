import type { ReactElement } from 'react';
import type { TOptionElement } from './LegacySelect';
import styles from './style.module.scss';

export interface LegacySelectOptgroupProps {
	children?: TOptionElement;
	label?: string | ReactElement;
}

/** @deprecated Use LegacySelectOptgroupProps. */
export type IOptgroup = LegacySelectOptgroupProps;

export const LegacySelectOptgroup = ({ children, label }: LegacySelectOptgroupProps) => (
	<li role="presentation">
		<ul role="group" className={styles.optgroup}>
			{label && <li role="presentation" className={styles.label}>{label}</li>}
			{children}
		</ul>
	</li>
);
