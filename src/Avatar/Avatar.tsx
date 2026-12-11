import type { HTMLAttributes, ReactNode } from 'react';
import { Image, type ImageProps } from '../Image/Image';
import styles from './style.module.scss';

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
	source?: string | null;
	initials?: ReactNode;
	alt?: string;
	size?: 'sm' | 'lg';
	thumbhash?: string | null;
	imageProps?: Omit<ImageProps, 'source' | 'alt' | 'thumbhash' | 'fallback' | 'cover'>;
}

export const Avatar = ({
	source, initials, alt = '', size = 'sm', thumbhash, imageProps, className, ...props
}: AvatarProps) => (
	<span
		{...props}
		role={alt ? 'img' : props.role}
		aria-label={alt || props['aria-label']}
		aria-hidden={props['aria-hidden'] ?? (!alt && !props['aria-label'] && !props['aria-labelledby'] ? true : undefined)}
		className={[styles.avatar, size === 'lg' && styles.large, className].filter(Boolean).join(' ')}
	>
		{source
			? <Image width={96} height={96} {...imageProps} source={source} thumbhash={thumbhash}
				fallback={initials ?? ''} alt="" cover />
			: initials}
	</span>
);
