import { useEffect, useState } from 'react';
import { File, type TFileData } from '../File/File';
import { UploadImagesItem, type TImageData, type UploadImagesItemProps } from './UploadImagesItem';
import styles from './style.module.scss';

export interface UploadImagesProps {
	/** Called for each new image once it is added: upload it and report with `setWait` / `setId`. */
	onChange?: (data: TImageData) => void;
	onChangeArray?: (data: UploadImagesItemProps[]) => void;
	onClick?: (data: TImageData) => void;
	imagesArray?: TImageData[];
}

/** @deprecated Use UploadImagesProps. */
export type IUploadImages = UploadImagesProps;

export const UploadImages = ({ imagesArray, onChange, onChangeArray, onClick }: UploadImagesProps) => {
	const [images, setImages] = useState<UploadImagesItemProps[]>([]);

	const handleChange = (image: TFileData) => {
		setImages((images) => [...images, { ...image }]);
	};

	// Mutates in place: the item keeps the `setId` from its first render, so the object must stay the same
	const handleChangeId = (image: UploadImagesItemProps) => (id: string | number) => {
		image.id = id;
		setImages((images) => [...images]);
	};

	const handleRemove = (image: UploadImagesItemProps) => () => {
		setImages((images) => images.filter((current) => current !== image));
	};

	useEffect(() => {
		onChangeArray?.(images);
	}, [images]);

	useEffect(() => {
		if (imagesArray) setImages(imagesArray);
	}, [imagesArray]);

	return <div className={styles.container}>
		{images.map((image, index) => <UploadImagesItem key={image.name + index} {...image} onChange={onChange} onClick={onClick}
			onRemove={handleRemove(image)} onId={handleChangeId(image)} />)}
		<File onChange={handleChange} accept={['image/png']} className={styles.new} aria-label="Добавить изображение" multiple />
	</div>;
};
