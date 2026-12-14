import styles from "./style.module.scss";
import type { DropdownProps } from "./Dropdown";
import { useEffect, useMemo, useRef } from "react";

export interface DropdownItemsProps extends Pick<DropdownProps, 'items' | 'disabled' | 'enableRerenderItems' | 'inline'> {
	isOpen: boolean;
	id?: string;
};

export const DropdownItems = ({
	items,
	isOpen,
	enableRerenderItems,
	disabled,
	inline,
	id
}: DropdownItemsProps) => {
	const listRef = useRef<HTMLUListElement>(null);

	const renderItems = useMemo(() => {
		if (enableRerenderItems) {
			return isOpen ? items : null;
		}
		return items;
	}, [enableRerenderItems, items, isOpen]);

	useEffect(() => {
		// В потоке список не выходит за родителя — сдвигать его не нужно
		if (!isOpen || !listRef.current || inline) {
			// Очищаем стили при закрытии, чтобы при следующем открытии 
			// расчеты начинались с исходной позиции
			if (listRef.current) listRef.current.style.translate = '';
			return;
		}

		// Сбрасываем старое смещение перед новыми замерами. Отдельное свойство translate
		// не мешает transform, которым анимируется появление списка
		listRef.current.style.translate = '';

		// Замеряем координаты элемента в его "чистом" исходном состоянии
		const rect = listRef.current.getBoundingClientRect();
		const screenWidth = window.innerWidth;
		
		let translateX = 0;

		if (rect.left < 0) {
			// Упор в левый край: выталкиваем элемент вправо
			// Добавляем +8px для небольшого отступа от края экрана
			translateX = Math.abs(rect.left) + 8;
		} else if (rect.right > screenWidth) {
			// Упор в правый край: заталкиваем элемент влево
			// Вычитаем -8px для отступа от правого края
			translateX = -(rect.right - screenWidth + 8);
		}

		// Применяем смещение
		if (translateX !== 0) {
			listRef.current.style.translate = `${translateX}px 0`;
		}
	}, [isOpen, inline]);

	if (disabled) return null;

	return(<ul
		id={id}
		className={`${styles['dropdown-list']} ui-dropdown-list`}
		children={renderItems}
		ref={listRef}
	/>);
};