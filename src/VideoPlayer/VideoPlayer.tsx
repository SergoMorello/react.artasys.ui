import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cx } from '../helpers';
import { formatDuration } from './formatDuration';
import styles from './style.module.scss';

export interface VideoSource {
	url: string;
	/** Shorter side of this copy, px; shown as `720p` when there is a choice of sources. */
	size?: number;
}

export interface VideoPlayerProps {
	/** One or more copies of the same video, smallest first. */
	sources: VideoSource[];
	/** The copy to start with, by `size`; the largest by default. */
	initialSize?: number;
	poster?: string;
	/** Seconds, known before the video loads: shown in place of 0:00 until then. */
	duration?: number | null;
	/** What the player plays, for screen readers: the file name or the video's title. */
	label: string;
	className?: string;
	/**
	 * Where the video lives, as a video site's own button in its embedded player: a logo in the controls (and on the
	 * poster before the first play) that pauses the video and opens `href` in a new tab. Without `logo`, `label`.
	 */
	link?: VideoLink;
	/** The browser could not play the source. */
	onError?: () => void;
}

export interface VideoLink {
	href: string;
	/** What the link does, for screen readers and as its tooltip: «Смотреть на Files». */
	label: string;
	/** Shown in place of the label, e.g. `<FilesLogo />`. */
	logo?: ReactNode;
}

/** Arrow keys move this many seconds. */
const SEEK_STEP = 5;

/** The controls hide after this long without the pointer moving while the video plays, ms. */
const IDLE_DELAY = 2500;

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const icons = {
	// The centroid sits at the centre (2·7.5 + 21) / 3 = 12: a play triangle centred by its box looks pushed left.
	play: <path d="M7.5 5v14L21 12Z" fill="currentColor" strokeWidth="1.5" />,
	pause: <path d="M8 5v14M16 5v14" strokeWidth="3" />,
	volume: <>
		<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor" />
		<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
	</>,
	volumeOff: <>
		<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor" />
		<path d="m16 9.5 5 5M21 9.5l-5 5" />
	</>,
	maximize: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
	minimize: <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" />,
	replay: <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4" />,
};

const Icon = ({ name }: { name: keyof typeof icons }) => (
	<svg viewBox="0 0 24 24" aria-hidden="true" className={styles.icon}>{icons[name]}</svg>
);

/**
 * A video with the kit's own controls: play, a seek bar that shows what has loaded, time, sound,
 * a choice of size when there are several sources (the new one picks up where the last stopped) and full
 * screen. Keys while the player has focus: Space/K play and pause, ←/→ move 5 s, M sound, F full screen.
 * The player fills whatever holds it. `--video-player-accent` colours what was watched, the start button and the chosen
 * size (a light shade of `--arta-ui-accent` by default, as it lies on a dark picture); `--video-player-backdrop` the
 * colour around the picture; `--video-player-radius` its corners.
 * `.ui-video-player` and `.ui-video-player-bar` (the controls) let an app keep its own gestures off the player.
 */
export const VideoPlayer = ({ sources, initialSize, poster, duration: knownDuration, label, className, link, onError }: VideoPlayerProps) => {
	const root = useRef<HTMLDivElement>(null);
	const player = useRef<WebkitVideo>(null);
	const resume = useRef<{ time: number; playing: boolean } | null>(null);
	const idleTimer = useRef<number | null>(null);

	const [size, setSize] = useState(initialSize);
	const [playing, setPlaying] = useState(false);
	const [started, setStarted] = useState(false);
	const [ended, setEnded] = useState(false);
	const [waiting, setWaiting] = useState(false);
	const [time, setTime] = useState(0);
	const [duration, setDuration] = useState(knownDuration ?? 0);
	const [buffered, setBuffered] = useState(0);
	const [volume, setVolume] = useState(1);
	const [muted, setMuted] = useState(false);
	const [fullscreen, setFullscreen] = useState(false);
	const [idle, setIdle] = useState(false);
	// Where the pointer is over the seek bar: the time there, shown above it.
	const [aim, setAim] = useState<{ at: number; time: number } | null>(null);

	const source = sources.find(item => item.size === size) ?? sources[sources.length - 1];
	const sized = sources.filter((item): item is Required<VideoSource> => item.size !== undefined);

	useEffect(() => {
		const change = () => setFullscreen(document.fullscreenElement === root.current);
		document.addEventListener('fullscreenchange', change);
		return () => document.removeEventListener('fullscreenchange', change);
	}, []);

	useEffect(() => () => {
		if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
	}, []);

	// Paused, the controls stay; playing, they go once the pointer rests.
	const wake = () => {
		setIdle(false);
		if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
		idleTimer.current = playing ? window.setTimeout(() => setIdle(true), IDLE_DELAY) : null;
	};
	useEffect(wake, [playing]);

	if (!source) return null;

	const toggle = () => {
		const video = player.current;
		if (!video) return;
		if (video.paused || video.ended) {
			video.play().catch(() => undefined);
		} else {
			video.pause();
		}
	};

	const seek = (seconds: number) => {
		const video = player.current;
		if (!video) return;
		video.currentTime = Math.min(Math.max(seconds, 0), duration || video.duration || 0);
		setTime(video.currentTime);
	};

	const toggleMute = () => {
		const video = player.current;
		if (!video) return;
		video.muted = !video.muted;
		if (!video.muted && video.volume === 0) video.volume = 1;
	};

	const changeVolume = (value: number) => {
		const video = player.current;
		if (!video) return;
		video.volume = value;
		video.muted = value === 0;
	};

	const toggleFullscreen = () => {
		if (document.fullscreenElement) {
			document.exitFullscreen().catch(() => undefined);
		} else if (root.current?.requestFullscreen) {
			root.current.requestFullscreen().catch(() => undefined);
		} else {
			// iPhone Safari opens only the video element itself in full screen.
			player.current?.webkitEnterFullscreen?.();
		}
	};

	const choose = (next: number) => {
		const video = player.current;
		if (next === source.size || !video) return;
		resume.current = { time: video.currentTime, playing: !video.paused };
		setSize(next);
	};

	const handleLoaded = () => {
		const video = player.current;
		const state = resume.current;
		if (!video || !state) return;
		resume.current = null;
		video.currentTime = state.time;
		if (state.playing) video.play().catch(() => undefined);
	};

	const handleProgress = () => {
		const video = player.current;
		if (!video || !video.buffered.length) return;
		setBuffered(video.buffered.end(video.buffered.length - 1));
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const target = event.target as HTMLElement;
		// Ranges take their own arrows, buttons their own Space.
		if (target.tagName === 'INPUT' && event.key.startsWith('Arrow')) return;
		if (target.tagName === 'BUTTON' && (event.key === ' ' || event.key === 'Enter')) return;

		const actions: Record<string, () => void> = {
			' ': toggle,
			'k': toggle,
			'ArrowLeft': () => seek(time - SEEK_STEP),
			'ArrowRight': () => seek(time + SEEK_STEP),
			'm': toggleMute,
			'f': toggleFullscreen,
		};
		const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
		if (!action) return;
		event.preventDefault();
		action();
		wake();
	};

	const handleAim = (event: PointerEvent<HTMLInputElement>) => {
		if (!duration || event.pointerType === 'touch') return;
		const box = event.currentTarget.getBoundingClientRect();
		const at = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
		setAim({ at, time: at * duration });
	};

	const linkTo = (place: string) => link && <a className={cx(styles.link, place)} href={link.href} target="_blank" rel="noopener"
		aria-label={link.label} title={link.label} onClick={() => player.current?.pause()}>
		{link.logo ?? link.label}
	</a>;

	const percent = (value: number) => duration ? `${Math.min(100, (value / duration) * 100)}%` : '0%';
	const shownVolume = muted ? 0 : volume;

	return (
		<div ref={root} tabIndex={0} role="region" aria-roledescription="видеоплеер" aria-label={label}
			className={cx('ui-video-player', styles.player, playing && styles.playing, idle && styles.idle, fullscreen && styles.fullscreen, className)}
			onKeyDown={handleKeyDown} onPointerMove={wake} onPointerDown={wake} onFocus={wake}>
			<video ref={player} className={styles.video} src={source.url} poster={poster}
				preload="metadata" playsInline tabIndex={-1}
				onClick={toggle} onDoubleClick={toggleFullscreen}
				onPlay={() => { setPlaying(true); setStarted(true); setEnded(false); }}
				onPause={() => setPlaying(false)}
				onEnded={() => { setPlaying(false); setEnded(true); }}
				onWaiting={() => setWaiting(true)}
				onPlaying={() => setWaiting(false)}
				onCanPlay={() => setWaiting(false)}
				onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
				onDurationChange={event => Number.isFinite(event.currentTarget.duration) && setDuration(event.currentTarget.duration)}
				onProgress={handleProgress}
				onVolumeChange={event => { setVolume(event.currentTarget.volume); setMuted(event.currentTarget.muted); }}
				onLoadedMetadata={handleLoaded}
				onError={onError} />

			{(!started || ended) && <button type="button" className={styles.start} onClick={toggle}
				aria-label={ended ? 'Смотреть снова' : 'Воспроизвести'}>
				<Icon name={ended ? 'replay' : 'play'} />
			</button>}

			{!started && duration > 0 && <span className={styles.badge} aria-hidden="true">{formatDuration(duration)}</span>}

			{!started && linkTo(styles.posterLink)}

			{waiting && playing && <span className={styles.spinner} role="status" aria-label="Загрузка"></span>}

			<div className={cx('ui-video-player-bar', styles.bar)}>
				<div className={styles.timeline}>
					<input type="range" className={cx(styles.range, styles.seek)} aria-label="Перемотка"
						min={0} max={duration || 0} step={0.1} value={Math.min(time, duration || 0)}
						aria-valuetext={`${formatDuration(time)} из ${formatDuration(duration)}`}
						style={{ '--played': percent(time), '--buffered': percent(buffered) } as CSSProperties}
						onPointerMove={handleAim} onPointerLeave={() => setAim(null)}
						onChange={event => seek(Number(event.target.value))} />
					{aim && <span className={styles.aim} style={{ '--aim': aim.at } as CSSProperties} aria-hidden="true">
						{formatDuration(aim.time)}
					</span>}
				</div>

				<div className={styles.row}>
					<button type="button" className={styles.button} onClick={toggle} aria-label={playing ? 'Пауза' : 'Воспроизвести'}>
						<Icon name={playing ? 'pause' : 'play'} />
					</button>

					<div className={styles.sound}>
						<button type="button" className={styles.button} onClick={toggleMute} aria-label={muted ? 'Включить звук' : 'Выключить звук'}>
							<Icon name={shownVolume ? 'volume' : 'volumeOff'} />
						</button>
						<input type="range" className={cx(styles.range, styles.volume)} aria-label="Громкость"
							min={0} max={1} step={0.05} value={shownVolume}
							aria-valuetext={`${Math.round(shownVolume * 100)}%`}
							style={{ '--played': `${shownVolume * 100}%`, '--buffered': '0%' } as CSSProperties}
							onChange={event => changeVolume(Number(event.target.value))} />
					</div>

					<span className={styles.time}>
						{formatDuration(time)}<span className={styles.total}> / {formatDuration(duration)}</span>
					</span>

					{sized.length > 1 && <div className={styles.sizes} role="group" aria-label="Качество видео">
						{sized.map(item => (
							<button type="button" key={`video-player-size-item-${item.size}`} aria-pressed={item.size === source.size}
								onClick={() => choose(item.size)}>
								{item.size}p
							</button>
						))}
					</div>}

					{linkTo(styles.barLink)}

					<button type="button" className={cx(styles.button, styles.expand)} onClick={toggleFullscreen}
						aria-label={fullscreen ? 'Выйти из полноэкранного режима' : 'Во весь экран'}>
						<Icon name={fullscreen ? 'minimize' : 'maximize'} />
					</button>
				</div>
			</div>
		</div>
	);
};
