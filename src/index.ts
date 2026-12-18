import './brands/brands.css';
import './brands/shared.css';

/* Legacy components: kept for older screens, new code uses Field-based controls */
export { Provider, type ProviderProps } from "./Provider/Provider";
export { Form, type FormProps, type IForm } from "./Form/Form";
export { useForm } from "./Form/useForm";
export { Element, Element as FormElement, type ElementProps } from "./Form/Element/Element";
export { LegacyInput, type LegacyInputProps } from "./Input/LegacyInput";
export { LegacySelect, type LegacySelectProps, type LegacySelectOptionProps, type LegacySelectOptgroupProps } from "./LegacySelect";
export { Checkbox, type CheckboxProps } from "./Checkbox/Checkbox";
export { File, type FileProps, type TFileData, type TFileMime } from "./File/File";
export { FileInput, type FileInputProps, type IFileInput } from "./FileInput/FileInput";
export { UploadImages, type UploadImagesProps, type IUploadImages } from "./UploadImages/UploadImages";
export { type UploadImagesItemProps, type IImage, type TImageData } from "./UploadImages/UploadImagesItem";
export { Dropdown, DropdownItem, type DropdownProps, type DropdownItemProps } from "./Dropdown";

export { Button, type ButtonProps } from "./Button/Button";
export { Spinner, type SpinnerProps } from "./Spinner/Spinner";
export { Loading, type LoadingProps } from "./Loading/Loading";
export { Progress, type ProgressProps } from "./Progress/Progress";
export { Image, imageSourceUrl, DEFAULT_IMAGE_SIZE, type ImageProps, type ImageSource } from "./Image/Image";
export { Avatar, type AvatarProps } from "./Avatar/Avatar";
export { Field, fieldDescription, type FieldProps, type FieldFeedback } from "./Field/Field";
export { Input, FieldInput, type InputProps, type FieldInputProps } from "./Input/Input";
export { formatPhone, samePhone, type PhoneRegion } from "./Input/phone";
export { normalizeAmount, formatAmount, amountPattern } from "./Input/amount";
export { Select } from "./Select";
export { SelectOption, SelectOptgroup, type SelectProps } from "./NativeSelect/NativeSelect";
export { EditableSelect, type EditableSelectOption, type EditableSelectProps } from "./Select/EditableSelect";
export { CheckboxSelect, type CheckboxSelectOption, type CheckboxSelectProps } from "./Select/CheckboxSelect";
export { SearchSelect, type SearchSelectOption, type SearchSelectProps } from "./SearchSelect/SearchSelect";
export { Tabs, selectTab, type TabsProps, type PanelTabsProps, type LinkTabsProps,
	type PanelTab, type LinkTab } from "./Tabs/Tabs";
export { CodeInput, type CodeInputProps } from "./CodeInput/CodeInput";
export { Switch, type SwitchProps } from "./Switch/Switch";
export { Badge, NotificationBadge, type BadgeProps, type NotificationBadgeProps } from "./Badge/Badge";
export { Pagination, type PaginationProps, type PageLink } from "./Pagination/Pagination";
export { InfiniteList, type InfiniteListProps, type InfiniteListLabels } from "./InfiniteList/InfiniteList";
export { Modal, withModal, useModal, ModalProvider, ModalConfig, ModalFooter, ModalContentScroll, ModalPopupItem,
	type ModalOptions, type ModalProps, type TModal, type TUseModalControl, type TModalConfigAction, type TPropsRender,
	type TConfigComponent, type ModalProviderProps, type TShowEvent, type WithModalComponent, type ModalFooterProps,
	type ModalContentScrollProps, type ModalPopupItemProps } from "./Modal/Modal";
export { useConfirmation, ConfirmationProvider, type ConfirmationProps, type ConfirmationData,
	type ConfirmationSubmit, type ConfirmationProviderProps } from "./Confirmation";
export { showImageViewer, hideImageViewer, ImageViewerProvider, type ImageViewerImage, type ImageViewerData,
	type ImageViewerProviderProps } from "./ImageViewer";
export { CookieConsentBanner, type CookieConsentBannerProps } from "./CookieConsentBanner/CookieConsentBanner";
export { FileArea, getFileUploadKey, type FileAreaProps, type FileAreaLabels,
	type FileUploadState, type FileUploadStatus } from "./FileArea/FileArea";
export { ByteSizeInput, type ByteSizeInputProps, type ByteUnit } from "./ByteSizeInput/ByteSizeInput";
export { Quota, type QuotaProps } from "./Quota/Quota";
export { PageHeader, Panel, Details, type PageHeaderProps, type PanelProps, type DetailsProps } from "./Layout/Layout";
export { Stepper, type StepperProps } from "./Stepper/Stepper";
export { RangeSlider, type RangeSliderProps, type Range } from "./RangeSlider/RangeSlider";
export { Carousel, type CarouselProps } from "./Carousel/Carousel";
export { useCarousel } from "./Carousel/useCarousel";
export { LoadingOverlay, type LoadingOverlayProps } from "./LoadingOverlay/LoadingOverlay";
export { VideoPlayer, type VideoPlayerProps, type VideoSource, type VideoLink } from "./VideoPlayer/VideoPlayer";
export { FilesLogo } from "./VideoPlayer/FilesLogo";
export { formatDuration } from "./VideoPlayer/formatDuration";
export type { NavigationLink } from "./ui-types";
