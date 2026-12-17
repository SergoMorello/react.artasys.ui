import { useId } from 'react';
import styles from './style.module.scss';

/** ARTA SKYnet Files: its mark and name, for `VideoPlayer`'s `link` to the video on Files. */
export const FilesLogo = () => {
	const gradient = useId();

	return <span className={styles.logo}>
		<svg viewBox="0 0 64 64" aria-hidden="true">
			<defs>
				<linearGradient id={gradient} x1="0.21" y1="0.09" x2="0.79" y2="0.91">
					<stop offset="0" stopColor="#56c0f2" />
					<stop offset="1" stopColor="#2479df" />
				</linearGradient>
			</defs>
			<rect width="64" height="64" rx="16" fill={`url(#${gradient})`} />
			<path transform="translate(12 12) scale(1.6667)" d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3V7Z"
				fill="none" stroke="#fff" strokeLinejoin="round" strokeWidth="2" />
		</svg>
		Files
	</span>;
};
