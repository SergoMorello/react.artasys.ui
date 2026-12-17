# React Arta System UI

Общие React-компоненты ARTA. Пакет `react-artasys-ui` поддерживает React 18 и 19.

Импортируйте только нужные компоненты: каждый компонент сам подключает свои стили, а остальные компоненты и их CSS не попадают в сборку приложения. Отдельно импортировать стили не нужно.

```tsx
import { Avatar, Image, Select, Tabs } from 'react-artasys-ui';

<Avatar source={user.avatar} thumbhash={user.avatar_thumbhash} initials={user.initials} />;

<Image source={previewUrl} thumbhash={thumbhash} alt="Превью файла" loading="lazy" />;

<Select label="Роль" name="role" defaultValue="member">
	<Select.Option value="member">Участник</Select.Option>
	<Select.Option value="admin">Администратор</Select.Option>
</Select>;

<Tabs label="Настройки" defaultValue="profile" tabs={[
	{ id: 'profile', label: 'Профиль', content: <ProfileForm /> },
	{ id: 'access', label: 'Доступ', content: <AccessForm /> },
]} />;
```

## Компоненты

| Компоненты | Использование |
| --- | --- |
| `Image`, `Avatar` | URL и Base64 ThumbHash, запасное содержимое, а у аватара инициалы. `Image` принимает стандартные параметры изображения, включая `srcSet` и `sizes`. `cover` заполняет контейнер с заданным размером. |
| `Field`, `Input`, `FieldInput`, `CodeInput`, `Switch`, `Select` | Нативные контролы с подписью, подсказкой и ошибкой. `Field` подходит и для полей с маской приложения. Рефы контролов можно передать через `register()`. |
| `ByteSizeInput` | Управляемое поле объёма. `value` и `onValueChange` используют байты. Параметр `name` добавляет значение в отправку формы. `className` получает поле числа, `selectClassName` — селект единиц, `fieldClassName` — обёртка с подписью, как у `Input`. |
| `Button`, `Badge`, `NotificationBadge` | Действия, индикатор загрузки, статусы и счётчики. Тон статуса задаёт экран, например `danger` для ошибки. |
| `Tabs`, `Pagination` | Переключение панелей и навигация. Ссылки по умолчанию используют `<a>`. В Inertia передайте `linkComponent={Link}`, а табам-ссылкам также передайте `path={usePage().url}`. |
| `InfiniteList` | Список с курсорной пагинацией: следующая страница грузится, когда конец списка подходит к экрану (`auto={false}` — только по кнопке). Элементы рендерятся в разметке приложения (`as="ul"` для карточек в `li`). `loaded` и `total` показывают «Показано 120 из 2005» со шкалой, `error` — причину и кнопку повтора. На сервере и до загрузки скриптов вместо подгрузки стоит ссылка `nextHref` на страницу с `?cursor=` (в Inertia `linkComponent={Link}`). Виртуализации нет. |
| `FileArea`, `Quota` | Выбор файлов, перетаскивание, ограничения и отображение прогресса. Приложение передаёт состояние загрузки по ключам `getFileUploadKey(file)`, выполняет загрузку, отмену и повтор. `Quota` принимает числа и форматтер приложения. |
| `CookieConsentBanner` | Управляемый компонент с `open` и обработчиком результата. Приложение закрывает его после решения и сохраняет выбор. |
| `Provider`, `Modal` | `Provider` оборачивает приложение один раз и уже включает `Modal.Provider` из react-hoc-modal, окно `useConfirmation` и просмотр `showImageViewer`. `Modal` — это `react-hoc-modal` без изменений, см. [раздел ниже](#модальные-окна-modal). |
| `useConfirmation`, `ConfirmationProvider` | Окно подтверждения на react-hoc-modal, см. [раздел ниже](#окно-подтверждения-useconfirmation). |
| `showImageViewer`, `hideImageViewer`, `ImageViewerProvider` | Просмотр фото на весь экран, см. [раздел ниже](#просмотр-фото-showimageviewer). |
| `Stepper` | Число с кнопками − и +, например количество в корзине. Введённое значение применяется по Enter или при потере фокуса и держится в пределах `min`…`max`. Клики не уходят наружу, поэтому степпер можно класть в карточку-ссылку. |
| `RangeSlider` | Диапазон с двумя ползунками, например цена в фильтре. `value` и `onChange` используют пару `[от, до]`; поля «От» и «До» для точного ввода отключаются через `inputs={false}`. |
| `Carousel`, `useCarousel` | Слайды на нативной прокрутке со snap: свайп, маркеры, стрелки (`arrows`) и клавиши ← →. `previewOnHover` переключает слайд при наведении на маркер — для карточек товара. Маркеров не больше `maxMarkers` (по умолчанию 10): при большем числе остаются первый, последний и ближайшие к текущему, пропуски показывает «…». `useCarousel(items, initial)` хранит индекс и даёт `next`, `previous`. |
| `VideoPlayer`, `formatDuration` | Видео со своими контролами: воспроизведение, перемотка с загруженной частью, время, звук, полный экран и выбор качества, если в `sources` несколько копий с `size` (новая копия продолжает с того же места). Клавиши при фокусе: Пробел/K, ← → на 5 с, M — звук, F — полный экран. Плеер заполняет контейнер. `--video-player-accent` красит просмотренную часть, кнопку запуска и выбранное качество (по умолчанию светлый оттенок `--arta-ui-accent`, в бренде ArtaComp — оранжевый), `--video-player-backdrop` — фон, `--video-player-radius` — скругление; `link={{ href, label, logo: <FilesLogo /> }}` добавляет кнопку-логотип, как у YouTube: в панели и на постере до запуска, по клику видео ставится на паузу, а ссылка открывается в новой вкладке; классы `ui-video-player` и `ui-video-player-bar` (контролы) позволяют приложению не вешать свои жесты на плеер. `label` — название видео для скринридера. `formatDuration(секунды)` даёт `1:02:05`. |
| `LoadingOverlay` | Содержимое остаётся на месте и затемняется под спиннером, пока `active`. `sticky` держит спиннер в видимой части длинного списка. |
| `PageHeader`, `Panel`, `Details` | Заголовок страницы, секция и список свойств. Действия, ссылки и иконки передаются как React-элементы. |

Для табов внутри страницы можно использовать `value` и `onChange`, а `keepMounted` сохраняет состояние скрытых панелей. `syncHash` включает переходы по хешу в неуправляемом режиме. При использовании `anchors` или `anchorPrefix` внешняя ссылка может открыть нужную вкладку и прокрутить до элемента внутри неё.

## Сборка пакета и бандл приложения

- `dist` повторяет структуру `src`: на каждый модуль свой `.js` (ES) и `.cjs` (CommonJS), рядом его `.css`. Зависимости (`@react-input/mask`, `react-hook-form`, `thumbhash`, `react-hoc-modal`) не встраиваются в пакет, их ставит приложение.
- В `package.json` указано `"sideEffects": ["**/*.css"]`, поэтому Vite, webpack и Next.js выбрасывают неиспользуемые модули. Например, `import { Input }` добавляет только `Input`, `Field` и маску телефона, примерно 3 КБ CSS вместо 90.
- ES-модули сами импортируют свой CSS. Глобальный `import 'react-artasys-ui/dist/styles.css'` больше не нужен, а в приложении на Vite вреден: стили попадут в сборку дважды, и часть правил библиотеки окажется после стилей приложения. Файл `dist/styles.css` (он же `react-artasys-ui/styles.css`) оставлен для CommonJS и подключения без сборщика.
- Директива `"use client"` стоит только в модулях, которые используют React. Поэтому серверный компонент Next.js (App Router) может импортировать компоненты прямо из `react-artasys-ui`, а `formatPhone` и `normalizeAmount` работают и на сервере.
- В Node без сборщика ES-сборку импортировать нельзя из-за CSS-импортов. Используйте `require('react-artasys-ui')` или подключайте пакет через сборщик, как в SSR-сборке Vite (`ssr.noExternal`).

## Устройство компонентов

- Компонент лежит в `src/<Имя>/<Имя>.tsx` и экспортируется по имени (`export const Button`), а его параметры — как `<Имя>Props`. Прежние имена типов (`IForm`, `IFileInput`, `IUploadImages`, `IImage`, `ISelect`…) оставлены как устаревшие синонимы.
- Если у компонента есть части, их собирает `index.ts` папки: `Dropdown.Item`, `LegacySelect.Option`, `LegacySelect.Optgroup`.
- Стили лежат в `style.module.scss`. Цвета берутся из `--arta-ui-*` (`src/brands/shared.css`), а у старых компонентов сначала из переменных бренда (`--brand-*`, `--neutral-*`), затем из `--arta-ui-*`. Поэтому без класса бренда на `body` они тоже выглядят правильно.
- Классы собираются через `cx()` из `src/helpers.ts`. Глобальные классы `ui-*` (`ui-button-container`, `ui-form-element`, `ui-checkbox-indicator`, `ui-select-container`…) сохранены, на них опираются стили приложений.
- У интерактивных элементов есть видимый фокус (`--arta-ui-focus`) и управление с клавиатуры. Анимации отключаются при `prefers-reduced-motion`.
- Старые компоненты (`Form`, `useForm`, `Element`, `LegacyInput`, `LegacySelect`, `Checkbox`, `File`, `FileInput`, `UploadImages`) оставлены для прежних экранов. В новом коде используйте `Field`, `Input`, `Select`, `Switch`, `FileArea`.

## Режимы Input

- `<Input type="tel" phoneRegion="RU" />` применяет маску России. Для США передайте `phoneRegion="US"`. `formatPhone` форматирует сохранённое значение, а `samePhone` сравнивает номера по цифрам.
- `<Input type="money" />` группирует разряды и принимает точку или запятую. Перед отправкой формы `normalizeAmount` убирает пробелы и заменяет запятую на точку.
- `<Input textarea rows={3} maxRows={8} />` увеличивает высоту при вводе. Используйте этот режим вместо прежних экспортов `TextArea` и `FieldTextArea`.
- `<Input type="search" aria-label="Поиск" icon={<SearchIcon />} />` ставит иконку в начало однострочного поля и сдвигает текст. Иконка декоративная, поэтому полю нужен `label` или `aria-label`. Размер, отступ и цвет задают `--arta-ui-input-icon-size` (16px), `--arta-ui-input-icon-offset` (12px) и `--arta-ui-input-icon-color`. С `textarea` иконка не выводится.
- `<Input type="number" />` и поле числа в `ByteSizeInput` выводятся без стрелок: число вводится с клавиатуры, стрелки клавиатуры его по-прежнему меняют.
- Прежний инпут с `formvalue` и `onChangeText` доступен как `LegacyInput`.

## Режимы Select

- `Select.Editable` — поле ввода с результатами поиска. Передавайте текст через `value`, а варианты через `options` с полями `value`, `label` и необязательным `content` для отображения имени и email. `onChange(text, option)` получает вариант только при выборе. Для поиска на сервере задайте `filterOptions={false}` и передавайте статус через `emptyMessage`.
- `Select.Checkbox` — список с флажками для множественного выбора. Передавайте выбранные идентификаторы через `value` и обновляйте их в `onChange`. У закреплённого варианта задайте `disabled: true` и текст пояснения в `hint`.

## Модальные окна Modal

`Modal` реэкспортирует [react-hoc-modal](https://www.npmjs.com/package/react-hoc-modal) целиком: `Modal.withModal`, `Modal.useModal`, `Modal.show(name)`, `Modal.hide(name?)`, `Modal.Footer`, `Modal.Config`, `Modal.ContentScroll`, `Modal.PopupItem` и `<Modal>`. Это тот же объект, поэтому окна, созданные через `react-hoc-modal` напрямую, работают с тем же провайдером. Именованные экспорты (`withModal`, `useModal`, `ModalFooter`…) и типы тоже доступны; `TConfig` экспортируется как `ModalOptions`, `TProvider` — как `ModalProviderProps`.

Пакет `react-hoc-modal` (^0.3.1) нужно установить в приложение. Провайдер окон уже входит в `Provider`, отдельный `Modal.Provider` не нужен (вложенный второй провайдер перехватит `Modal.show`). Параметр `SPA` передаётся в `Modal.Provider`, а `confirmation` — в окно подтверждения.

```tsx
import { Provider, Modal, Button } from 'react-artasys-ui';

const Profile = () => {
	const { state, hide } = Modal.useModal<{ email: string }>();
	return <>
		<p>{state?.email}</p>
		<Modal.Footer><Button onClick={hide}>Готово</Button></Modal.Footer>
	</>;
};

const ProfileModal = Modal.withModal(Profile, { title: 'Профиль' });

<Provider>
	<App />
	<ProfileModal />
</Provider>;

ProfileModal.setState({ email });
ProfileModal.show();
```

## Окно подтверждения useConfirmation

Хук открывает окно подтверждения на [react-hoc-modal](https://www.npmjs.com/package/react-hoc-modal), без состояния `open` в экране. Окно уже выводит `Provider`, его параметры передаются через `confirmation`:

```tsx
import { Provider } from 'react-artasys-ui';

<Provider confirmation={{ theme: 'light' }}>
	<App />
</Provider>
```

Выдвижная панель — это режим react-hoc-modal: `withModal(Menu, { drawer: 'left', drawerWidth: 'min(50%, 420px)' })`, затем `Menu.show()`. Отдельного компонента для неё в ките нет.

Без `Provider` окно выводит `ConfirmationProvider` внутри `Modal.Provider` из react-hoc-modal. Внутри `Provider` он ничего не добавляет и его параметры не применяются.

```tsx
const confirmDelete = useConfirmation<{ file: FileItem }>({
	message: 'Удалить файл?',
	danger: true,
	titleSubmit: 'Удалить',
	config: ({ file }) => ({ description: file.name, image: file.preview }),
	onSubmit: ({ data }) => api.delete(data.file.id),
});

<Button onClick={() => confirmDelete.show({ file })}>Удалить</Button>
```

- `message` выводится в заголовке, `description`, `image` (с `imageThumbhash` и `enableImageCircle`) — в теле окна. `render(data)` заменяет тело своим содержимым.
- `enableTextInput` добавляет поле текста (`textInputMultiline`, `textInputPassword`, `titleTextInput`). С `textRequire` кнопка отправки неактивна, пока поле пустое. `enableDateTimeInput` добавляет поле даты и времени не раньше текущего момента (`titleDateTimeInput`).
- `onSubmit({ data, text, dateTime, hide, setWait })` получает данные из `show(data)`. Если вернуть промис, окно показывает загрузку, закрывается после успеха и остаётся открытым при ошибке. Если вернуть `true`, окно ждёт вызова `hide()`. В остальных случаях окно закрывается сразу.
- `onCancel(data)` вызывается при нажатии отмены, Escape, клике по фону и смахивании вниз. Во время загрузки окно закрыть нельзя.
- `config(data)` задаёт параметры, которые зависят от `show(data)`. Хук всегда вызывает последние `onSubmit` и `onCancel`, список зависимостей не нужен.
- `titleSubmit` и `titleCancel` задают подписи кнопок (по умолчанию «Подтвердить» и «Отмена»). На узких экранах окно открывается как нижняя панель, это отключается через `confirmation={{ bottomSheet: false }}` у `Provider`.

## Просмотр фото showImageViewer

Открывает фото на весь экран: тёмный фон, фото целиком вписано в окно, подпись и счётчик «3 из 8» сверху, стрелки по бокам. Листать можно стрелками, клавишами ← → и свайпом (на телефоне стрелок нет). Escape, крестик или клик мимо фото закрывают просмотр. Окно уже выводит `Provider`; без него — `ImageViewerProvider` внутри `Modal.Provider`.

```tsx
import { showImageViewer } from 'react-artasys-ui';

<button onClick={() => showImageViewer({
	images: photos.map(photo => ({ src: photo.url })),
	index: 2,
	title: album.title,
})}>…</button>
```

- `images` — список `{ src, alt?, caption? }`, `index` — с какого фото открыть (по умолчанию 0).
- `title` — общая подпись для всех фото, например название товара или альбома. Без неё над фото выводится его `caption`, например название сертификата.
- `hideImageViewer()` закрывает просмотр, например при переходе на другую страницу.
- Фон меняется через `--image-viewer-backdrop`.

## Разработка

Библиотека и Storybook собираются на Vite. `npm run build` собирает `dist`, `npm run typecheck` проверяет типы, `npm run storybook` запускает Storybook на порту 6006, `npm test` запускает тесты.

## Оформление

Стили компонентов используют CSS Modules. Для оформления сайта можно переопределять `--arta-ui-surface`, `--arta-ui-text`, `--arta-ui-muted`, `--arta-ui-border`, `--arta-ui-accent`, `--arta-ui-soft` и `--arta-ui-radius` в контейнере или на `:root`. Для тёмной темы задайте `data-arta-theme="dark"` на контейнере. Размер аватара регулируется через `--arta-avatar-size`, максимальный размер пропорционального изображения — через `--ui-image-max-width` и `--ui-image-max-height`.
