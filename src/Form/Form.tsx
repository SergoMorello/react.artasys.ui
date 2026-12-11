import type { FormEvent, FormHTMLAttributes, ReactNode } from 'react';
import { Spinner } from '../Spinner/Spinner';
import { Progress } from '../Progress/Progress';
import { cx } from '../helpers';
import type { UIComponent } from '../ui-types';
import styles from './style.module.scss';

export interface FormProps extends UIComponent<FormHTMLAttributes<HTMLFormElement>> {
	children: ReactNode;
	/** Covers the form with a spinner, or with `progress` when it is a number. */
	wait?: boolean;
	progress?: number;
	progressRadius?: boolean;
}

/** @deprecated Use FormProps. */
export type IForm = FormProps;

/** Form that never reloads the page on submit. */
export const Form = ({ children, wait, progress, progressRadius = true, className, onSubmit, brand: _brand, ...props }: FormProps) => (
	<form aria-busy={wait || undefined} {...props} className={cx(styles.container, wait && styles.wait, className)}
		onSubmit={(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			onSubmit?.(event);
		}}>
		{children}
		<div className={styles['wait-indicator']} aria-hidden={!wait}>
			{typeof progress === 'number' ? <Progress radius={progressRadius} value={progress} /> : <Spinner />}
		</div>
	</form>
);
