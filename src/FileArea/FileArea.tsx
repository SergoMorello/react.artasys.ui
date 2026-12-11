import { useId, useRef, useState, type ReactNode } from 'react';
import styles from './style.module.scss';

export type FileUploadStatus = 'pending' | 'uploading' | 'success' | 'error' | 'cancelled';

export interface FileUploadState {
	status: FileUploadStatus;
	progress?: number | null;
	loadedBytes?: number;
	totalBytes?: number;
	error?: string;
}

export const getFileUploadKey = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

const labels = {
	title: 'Перетащите файлы сюда',
	subtitle: 'или выберите их на вашем устройстве',
	choose: 'Выбрать файлы',
	add: 'Добавить файлы',
	replace: 'Заменить файл',
	drop: 'Отпустите файлы здесь',
	clear: 'Очистить',
	dismiss: 'Закрыть сообщение',
	selected: 'Выбранные файлы',
	selectedCount: (count: number) => `Выбрано файлов: ${count}`,
	selectedSingle: 'Файл выбран',
	totalSize: (size: string) => `Общий размер: ${size}`,
	transfer: 'Загрузка файлов',
	transferTitle: 'Идёт загрузка файлов',
	transferSubtitle: 'Передача файлов на сервер',
	transferFooter: 'Выполняется передача файлов',
	selectionFooter: 'Файлы выбраны, но ещё не загружены',
	ready: 'Готов к загрузке',
	preparing: 'Подготовка…',
	fileTransfer: 'Загрузка файла',
	transferred: (loaded: string, total: string) => `${loaded} из ${total}`,
	processingStatus: 'Обрабатывается',
	pending: 'Ожидает загрузки',
	uploading: 'Загружается',
	processing: 'Сохраняем файл на сервере…',
	success: 'Загружен',
	error: 'Ошибка загрузки',
	cancelled: 'Отменён',
	retry: 'Повторить',
	cancel: 'Отменить',
	remove: 'Удалить',
	invalidType: (file: File) => `Недопустимый тип файла: ${file.name}`,
	invalidSize: (file: File, limit: string) => `Файл ${file.name} превышает ${limit}`,
	invalidCount: (max: number) => `Можно выбрать не более ${max} файлов`,
};

export type FileAreaLabels = Partial<typeof labels>;

export interface FileAreaProps {
	onFileSelect?: (files: File[]) => void;
	accept?: string;
	multiple?: boolean;
	disabled?: boolean;
	className?: string;
	title?: ReactNode;
	subtitle?: ReactNode;
	buttonText?: string;
	maxFileSize?: number;
	maxFiles?: number;
	uploading?: boolean;
	uploadProgress?: number | null;
	uploadLoadedBytes?: number;
	uploadTotalBytes?: number;
	fileUploads?: Readonly<Partial<Record<string, FileUploadState>>>;
	onCancelUpload?: () => void;
	onCancelFile?: (file: File, key: string) => void;
	onRetryFile?: (file: File, key: string) => void;
	footer?: ReactNode;
	icon?: ReactNode;
	icons?: { check?: ReactNode; file?: ReactNode; remove?: ReactNode };
	formatSize?: (bytes: number) => string;
	labels?: FileAreaLabels;
}

const formatBytes = (bytes: number) => {
	const units = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'];
	const power = bytes > 0 ? Math.min(units.length - 1, Math.max(0, Math.floor(Math.log(bytes) / Math.log(1024)))) : 0;
	return `${+(bytes / 1024 ** power).toFixed(power === 0 ? 0 : 1)} ${units[power]}`;
};

const matchesAccept = (file: File, accept?: string) => {
	const rules = accept?.split(',').map(rule => rule.trim().toLowerCase()).filter(Boolean);
	if (!rules?.length) return true;
	const mime = file.type.toLowerCase();
	return rules.some(rule => rule.startsWith('.') ? file.name.toLowerCase().endsWith(rule)
		: rule.endsWith('/*') ? mime.startsWith(rule.slice(0, -1)) : mime === rule);
};

const percent = (value?: number | null) => typeof value === 'number' && Number.isFinite(value)
	? Math.min(100, Math.max(0, value)) : undefined;

const fileKind = ({ name, type }: File) => {
	if (type.startsWith('image/')) return 'image';
	if (type.startsWith('video/')) return 'video';
	if (/\.(zip|rar|7z|tar|gz)$/i.test(name)) return 'archive';
	if (/\.pdf$/i.test(name)) return 'pdf';
	return undefined;
};

const decorativeIcon = (icon: ReactNode) => icon
	? <span className={styles.icon} aria-hidden="true">{icon}</span>
	: null;

const UploadProgress = ({ value, label }: { value?: number; label: string }) => (
	<div className={styles['file-upload-progress-track']} role="progressbar" aria-label={label}
		aria-valuemin={0} aria-valuemax={100} aria-valuenow={value === undefined ? undefined : Math.round(value)}>
		<div className={[styles['file-upload-progress-fill'], value === undefined && styles['is-indeterminate']].filter(Boolean).join(' ')}
			style={value === undefined ? undefined : { width: `${value}%` }} />
	</div>
);

export const FileArea = ({
	onFileSelect, accept, multiple, disabled, className, title, subtitle, buttonText, maxFileSize, maxFiles,
	uploading, uploadProgress, uploadLoadedBytes, uploadTotalBytes, fileUploads, onCancelUpload, onCancelFile,
	onRetryFile, footer, icon, icons, formatSize = formatBytes, labels: customLabels,
}: FileAreaProps) => {
	const text = { ...labels, ...customLabels };
	const id = useId();
	const input = useRef<HTMLInputElement>(null);
	const dragDepth = useRef(0);
	const [files, setFiles] = useState<File[]>([]);
	const [dragging, setDragging] = useState(false);
	const [error, setError] = useState<string>();
	const locked = disabled || uploading;

	const update = (next: File[]) => {
		setFiles(next);
		onFileSelect?.(next);
	};

	const addFiles = (incoming: FileList | null) => {
		if (locked || !incoming?.length) return;
		const next = new Map(multiple ? files.map(file => [getFileUploadKey(file), file]) : []);
		let message: string | undefined;
		let added = false;
		for (const file of incoming) {
			if (!matchesAccept(file, accept)) {
				message = text.invalidType(file);
				continue;
			}
			if (maxFileSize !== undefined && file.size > maxFileSize) {
				message = text.invalidSize(file, formatSize(maxFileSize));
				continue;
			}
			const key = getFileUploadKey(file);
			if (next.has(key)) continue;
			if (maxFiles !== undefined && next.size >= maxFiles) {
				message = text.invalidCount(maxFiles);
				break;
			}
			next.set(key, file);
			added = true;
			if (!multiple) break;
		}
		setError(message);
		if (added) update([...next.values()]);
	};

	const selectedBytes = files.reduce((sum, file) => sum + file.size, 0);
	const aggregateBytes = uploadTotalBytes ?? selectedBytes;
	const pickLabel = files.length ? (multiple ? text.add : text.replace) : buttonText ?? text.choose;

	const aggregateProgress = percent(uploadProgress);
	const isDragging = dragging && !locked;

	return <div className={[styles['file-area'], disabled && styles['is-disabled'],
		uploading && styles['is-uploading'], className].filter(Boolean).join(' ')}>
		<input hidden type="file" ref={input} accept={accept} multiple={multiple} disabled={locked}
			onChange={event => {
				addFiles(event.currentTarget.files);
				event.currentTarget.value = '';
			}} />
		<div className={[styles['drop-area'], isDragging && styles['is-dragging'],
			files.length > 0 && styles['has-files']].filter(Boolean).join(' ')}
			data-dragging={isDragging || undefined}
			onDragEnter={event => {
				event.preventDefault();
				event.stopPropagation();
				if (event.dataTransfer.types.includes('Files')) {
					dragDepth.current++;
					setDragging(true);
				}
			}}
			onDragOver={event => {
				event.preventDefault();
				event.stopPropagation();
				event.dataTransfer.dropEffect = locked ? 'none' : 'copy';
			}}
			onDragLeave={event => {
				event.stopPropagation();
				dragDepth.current = Math.max(0, dragDepth.current - 1);
				if (!dragDepth.current) setDragging(false);
			}}
			onDrop={event => {
				event.preventDefault();
				event.stopPropagation();
				dragDepth.current = 0;
				setDragging(false);
				addFiles(event.dataTransfer.files);
			}}>
			{icon && <div className={styles['drop-icon']}>{decorativeIcon(icon)}</div>}
			<div id={`${id}-title`} className={styles['drop-title']}>
				{isDragging ? text.drop : uploading ? text.transferTitle : title ?? text.title}
			</div>
			<div className={styles['drop-subtitle']}>{uploading ? text.transferSubtitle : subtitle ?? text.subtitle}</div>
			<button type="button" className={styles['file-picker']} disabled={locked}
				onClick={() => input.current?.click()} aria-describedby={`${id}-title`}>
				{decorativeIcon(icon)}{pickLabel}
			</button>
		</div>
		{error && <div className={styles['file-area-error']}>
			<span role="alert">{error}</span>
			<button type="button" aria-label={text.dismiss} onClick={() => setError(undefined)}>
				{decorativeIcon(icons?.check) ?? '×'}
			</button>
		</div>}
		{uploading && !fileUploads && files.length !== 1 && <div className={styles['file-upload-progress']}>
			<div className={styles['file-upload-progress-heading']}>
				<span>{text.transfer}</span>
				{aggregateProgress !== undefined && <strong>{Math.round(aggregateProgress)}%</strong>}
			</div>
			<UploadProgress label={text.transfer} value={aggregateProgress} />
			{(uploadLoadedBytes !== undefined || onCancelUpload) && <div className={styles['file-upload-progress-bottom']}>
				{uploadLoadedBytes !== undefined && <span>{text.transferred(formatSize(uploadLoadedBytes), formatSize(aggregateBytes))}</span>}
				{onCancelUpload && <button type="button" className={styles['file-upload-cancel']}
					disabled={disabled} onClick={onCancelUpload}>{text.cancel}</button>}
			</div>}
		</div>}
		{files.length > 0 && <div className={styles['file-selection']}>
			<div className={styles['file-selection-header']}>
				<div className={styles['file-selection-heading']}>
					{icons?.check && <div className={styles['file-selection-check']}>{decorativeIcon(icons.check)}</div>}
					<div className={styles['file-selection-heading-text']}>
						<div className={styles['file-selection-title']}>
							{uploading ? text.transfer : multiple ? text.selectedCount(files.length) : text.selectedSingle}
						</div>
						<div className={styles['file-selection-summary']}>{text.totalSize(formatSize(selectedBytes))}</div>
					</div>
				</div>
				<button type="button" className={styles['file-selection-clear']} disabled={locked}
					onClick={() => { update([]); setError(undefined); }}>
					{decorativeIcon(icons?.remove)}{text.clear}
				</button>
			</div>
			<ul className={styles['file-selection-list']} aria-label={text.selected}>
				{files.map((file, index) => {
					const key = getFileUploadKey(file);
					const state = fileUploads?.[key] ?? (uploading && files.length === 1 ? {
						status: 'uploading' as const, progress: uploadProgress, loadedBytes: uploadLoadedBytes, totalBytes: uploadTotalBytes,
					} : undefined);
					const status = state?.status ?? 'pending';
					const progress = percent(state?.progress);
					const processing = status === 'uploading' && progress === 100;
					const kind = fileKind(file);
					const statusText = state ? (processing ? text.processingStatus : text[status]) : (uploading ? text.pending : text.ready);
					const caption = processing ? text.processing : state?.loadedBytes !== undefined
						? text.transferred(formatSize(state.loadedBytes), formatSize(state.totalBytes ?? file.size))
						: progress === undefined ? text.preparing : text.fileTransfer;
					const actionClass = `${styles['file-upload-cancel']} ${styles['file-item-cancel']}`;

					return <li className={styles['file-selection-item']} key={key}>
						{icons?.file && <div className={[styles['file-selection-icon'], kind && styles[`type-${kind}`]].filter(Boolean).join(' ')}>
							{decorativeIcon(icons.file)}
						</div>}
						<div className={styles['file-selection-info']}>
							<div className={styles['file-selection-name']} title={file.name}>{file.name}</div>
							<div className={styles['file-selection-meta']}>
								<span>{formatSize(file.size)}</span>
								<span className={styles['file-selection-dot']} aria-hidden="true">•</span>
								<span className={styles['file-selection-ready']} data-status={status} aria-live="polite">
									<span className={styles['file-selection-ready-dot']} aria-hidden="true" />
									{statusText}
								</span>
							</div>
							{status === 'uploading' && <div className={styles['file-item-progress']}>
								<div className={styles['file-item-progress-caption']}>
									<span>{caption}</span>
									{!processing && <strong>{progress === undefined ? '…' : `${Math.round(progress)}%`}</strong>}
								</div>
								<UploadProgress label={`${text.uploading} ${file.name}`} value={processing ? undefined : progress} />
							</div>}
							{status === 'error' && state?.error && <div className={styles['file-item-error']} role="alert">{state.error}</div>}
						</div>
						{status === 'error' && onRetryFile && <button type="button" className={actionClass} disabled={disabled}
							onClick={() => onRetryFile(file, key)} aria-label={`${text.retry} ${file.name}`}>{text.retry}</button>}
						{status === 'uploading' && (onCancelFile || (files.length === 1 && onCancelUpload))
							? <button type="button" className={actionClass} disabled={disabled}
								onClick={() => onCancelFile ? onCancelFile(file, key) : onCancelUpload?.()}
								aria-label={`${text.cancel} ${file.name}`}>{text.cancel}</button>
							: <button type="button" className={styles['file-selection-remove']} disabled={locked || status === 'uploading'}
								onClick={() => { update(files.filter((_, i) => index !== i)); setError(undefined); }}
								aria-label={`${text.remove} ${file.name}`} title={`${text.remove} ${file.name}`}>
								{decorativeIcon(icons?.remove) ?? '×'}
							</button>}
					</li>;
				})}
			</ul>
			<div className={styles['file-selection-footer']}>{footer ?? (uploading ? text.transferFooter : text.selectionFooter)}</div>
		</div>}
	</div>;
};
