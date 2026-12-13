import { useCallback, useState } from 'react';

/**
 * State of a `Carousel`: the shown index and steps that wrap around.
 * `initial` is an index, or the id of the item to start with (looked up in `idField`).
 */
export const useCarousel = <T,>(items: readonly T[] = [], initial?: number | string, idField = 'id' as keyof T) => {
	const [index, setIndex] = useState(() => {
		if (typeof initial === 'number') return initial;
		if (typeof initial === 'string') {
			const found = items.findIndex(item => String(item[idField]) === initial);
			return found === -1 ? 0 : found;
		}
		return 0;
	});
	const count = items.length;

	const next = useCallback(() => count > 1 && setIndex(current => (current + 1) % count), [count]);
	const previous = useCallback(() => count > 1 && setIndex(current => (current - 1 + count) % count), [count]);

	return { index, setIndex, next, previous };
};
