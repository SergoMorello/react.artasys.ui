import { useCallback, useEffect, useRef, useState } from 'react';
import Modal from 'react-hoc-modal';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { Image } from '../Image/Image';
import { isThenable, toLocalInput } from './helpers';
import type { ConfirmationData, ConfirmationModalProps, ConfirmationState } from './types';
import styles from './style.module.scss';

export const ConfirmationContent = ({ theme, bottomSheet = true }: ConfirmationModalProps) => {
	const { state, hide } = Modal.useModal<ConfirmationState>();
	// Snapshot of this opening: a later show() does not change a dialog already on screen
	const [{ source, data }] = useState(() => state as ConfirmationState);
	const [options] = useState<ConfirmationData>(() => ({ ...source.current, ...source.current.config?.(data) }));
	const [wait, setWait] = useState(false);
	const [text, setText] = useState('');
	const [now] = useState(() => toLocalInput(new Date()));
	const [dateTime, setDateTime] = useState(now);
	const settled = useRef(false);
	const mounted = useRef(false);

	Modal.useModal({
		title: options.message ?? '',
		theme,
		bottomSheet,
		disableClose: wait,
	}, [wait, theme, bottomSheet]);

	// The content unmounts once the dialog has closed: closed without an answer means cancel.
	// The timeout lets StrictMode remount it without a false cancel.
	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
			setTimeout(() => {
				if (!mounted.current && !settled.current) source.current.onCancel?.(data);
			});
		};
	}, []);

	const close = useCallback(() => {
		settled.current = true;
		hide();
	}, [hide]);

	const cancel = () => {
		settled.current = true;
		source.current.onCancel?.(data);
		hide();
	};

	const blocked = wait || (options.textRequire && !text.trim());

	const submit = () => {
		if (blocked) return;
		const result = source.current.onSubmit({
			data,
			text,
			dateTime: options.enableDateTimeInput && dateTime ? new Date(dateTime) : undefined,
			hide: close,
			setWait,
		});
		if (result === true) {
			setWait(true);
		} else if (isThenable(result)) {
			setWait(true);
			result.then(close, () => setWait(false));
		} else {
			close();
		}
	};

	return <form className={styles.body} noValidate onSubmit={event => {
		event.preventDefault();
		submit();
	}}>
		{options.render ? options.render(data) : <>
			{(options.image || options.description) && <div className={styles.summary}>
				{options.image && <Image source={options.image} thumbhash={options.imageThumbhash} alt="" cover
					width={72} height={72}
					frameClassName={[styles.image, options.enableImageCircle && styles.circle].filter(Boolean).join(' ')}/>}
				{options.description && <div className={styles.description}>{options.description}</div>}
			</div>}
			{options.enableTextInput && <Input full autoFocus label={options.titleTextInput}
				placeholder={options.titleTextInput} textarea={options.textInputMultiline}
				type={options.textInputPassword ? 'password' : 'text'} required={options.textRequire}
				value={text} disabled={wait} onChange={event => setText(event.currentTarget.value)}/>}
			{options.enableDateTimeInput && <Input full type="datetime-local" label={options.titleDateTimeInput}
				min={now} value={dateTime} disabled={wait} onChange={event => setDateTime(event.currentTarget.value)}/>}
		</>}
		<Modal.Footer>
			<div className={styles.actions}>
				<Button type="button" size="small" variant="secondary" disabled={wait} onClick={cancel}>
					{options.titleCancel ?? 'Отмена'}
				</Button>
				<Button type="submit" size="small" variant={options.danger ? 'danger' : 'primary'}
					wait={wait} disabled={blocked}>
					{options.titleSubmit ?? 'Подтвердить'}
				</Button>
			</div>
		</Modal.Footer>
	</form>;
};
