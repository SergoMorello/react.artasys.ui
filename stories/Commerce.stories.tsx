import { useState } from 'react';
import type { Meta } from '@storybook/react-vite';
import { Carousel, LoadingOverlay, RangeSlider, Stepper, useCarousel } from '../src';

export default { title: 'UI/Commerce' } as Meta;

export const Quantity = () => {
	const [value, setValue] = useState(1);
	return <Stepper value={value} onChange={setValue} max={100} unit="шт." />;
};

export const PriceRange = () => {
	const [value, setValue] = useState<[number, number]>([12000, 480000]);
	return <div style={{ maxInlineSize: 240 }}>
		<RangeSlider label="Цена" unit="₽" min={0} max={650000} step={500} value={value} onChange={setValue} />
	</div>;
};

const slides = ['#131211', '#F9AC38', '#005CA9'];

export const Slides = () => {
	const { index, setIndex } = useCarousel(slides);
	return <div style={{ inlineSize: 320, blockSize: 220 }}>
		<Carousel index={index} onIndexChange={setIndex} arrows previewOnHover label="Фотографии станка">
			{slides.map(color => <div key={color} style={{ inlineSize: '100%', blockSize: '100%', background: color }} />)}
		</Carousel>
	</div>;
};

export const Reloading = () => <LoadingOverlay active>
	<p style={{ padding: 24 }}>Список заказов остаётся на месте, пока загружается новая страница.</p>
</LoadingOverlay>;
