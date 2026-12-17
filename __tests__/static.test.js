import { renderToStaticMarkup } from 'react-dom/server';
import { createElement as h } from 'react';
import { NativeSelect } from '../src/NativeSelect/NativeSelect';
import { Tabs } from '../src/Tabs/Tabs';
import { Input } from '../src/Input/Input';
import { ByteSizeInput } from '../src/ByteSizeInput/ByteSizeInput';
import { normalizeAmount } from '../src/Input/amount';
import { formatPhone, samePhone } from '../src/Input/phone';
import { InfiniteList } from '../src/InfiniteList/InfiniteList';
import { visibleMarkers } from '../src/Carousel/Carousel';
import { VideoPlayer } from '../src/VideoPlayer/VideoPlayer';
import { formatDuration } from '../src/VideoPlayer/formatDuration';
import { FilesLogo } from '../src/VideoPlayer/FilesLogo';

jest.mock('../src/NativeSelect/style.module.scss', () => ({}));
jest.mock('../src/Field/style.module.scss', () => ({}));
jest.mock('../src/Tabs/style.module.scss', () => ({}));
jest.mock('../src/Input/input.module.scss', () => ({}));
jest.mock('../src/ByteSizeInput/style.module.scss', () => ({}));
jest.mock('../src/Stepper/style.module.scss', () => ({}));
jest.mock('../src/RangeSlider/style.module.scss', () => ({}));
jest.mock('../src/Carousel/style.module.scss', () => ({}));
jest.mock('../src/LoadingOverlay/style.module.scss', () => ({}));
jest.mock('../src/Spinner/style.module.scss', () => ({}));
jest.mock('../src/InfiniteList/style.module.scss', () => ({}));
jest.mock('../src/Button/style.module.scss', () => ({}));
jest.mock('../src/Loading/style.module.scss', () => ({}));
jest.mock('../src/VideoPlayer/style.module.scss', () => ({}));

test('renders a native select with the selected option and accessible feedback', () => {
	const html = renderToStaticMarkup(h(NativeSelect, {
		id: 'role', label: 'Role', note: 'Scope', error: 'Choose a role', name: 'role', defaultValue: 'member', fieldClassName: 'app-field',
	}, h(NativeSelect.Option, { value: 'member' }, 'Member')));

	expect(html).toMatch(/^<div class="[^"]*app-field">/);
	expect(html).toContain('<label for="role">Role</label>');
	expect(html).toContain('aria-describedby="role-error role-note"');
	expect(html).toContain('<option value="member" selected="">Member</option>');
});

test('uses the most specific path for link tabs and mounts only the active panel by default', () => {
	const pageTabs = renderToStaticMarkup(h(Tabs, {
		label: 'Files',
		path: '/files/archive?sort=new',
		tabs: [{ href: '/files', label: 'Files' }, { href: '/files/archive', label: 'Archive' }],
	}));
	expect(pageTabs).toMatch(/href="\/files\/archive"[^>]*aria-current="page"/);
	expect(pageTabs.match(/aria-current/g)).toHaveLength(1);

	const panelTabs = renderToStaticMarkup(h(Tabs, {
		label: 'Settings',
		value: 'access',
		tabs: [
			{ id: 'profile', label: 'Profile', content: 'Profile panel' },
			{ id: 'access', label: 'Access', content: 'Access panel' },
		],
	}));
	expect(panelTabs).toContain('Access panel');
	expect(panelTabs).not.toContain('Profile panel');
	expect(panelTabs).toContain('aria-selected="true"');
});

test('formats money and regional phones on the server', () => {
	const money = renderToStaticMarkup(h(Input, { type: 'money', defaultValue: '1234567,50' }));
	expect(money).toContain('inputMode="decimal"');
	expect(money).toContain('value="1 234 567,50"');
	expect(normalizeAmount('1 234 567,50')).toBe('1234567.50');

	const ru = renderToStaticMarkup(h(Input, { type: 'tel', phoneRegion: 'RU', defaultValue: '89001234567' }));
	const us = renderToStaticMarkup(h(Input, { type: 'tel', phoneRegion: 'US', value: '2025550123', readOnly: true }));
	const eu = renderToStaticMarkup(h(Input, { type: 'tel', phoneRegion: 'EU', defaultValue: '+491234567' }));
	expect(ru).toContain('value="+7 (900)-123-45-67"');
	expect(us).toContain('value="+1 (202) 555-0123"');
	expect(eu).toContain('value="+491234567"');
	expect(samePhone('+1 (202) 555-0123', '+12025550123')).toBe(true);
});

test('uses a native textarea with row limits and field feedback', () => {
	const html = renderToStaticMarkup(h(Input, {
		textarea: true, rows: 3, maxRows: 7, htmlFor: 'message', name: 'message',
		label: 'Message', note: 'Help', error: 'Enter a message', defaultValue: 'Draft',
	}));

	expect(html).toContain('<label for="message">Message</label>');
	expect(html).toMatch(/<textarea[^>]*rows="3"/);
	expect(html).toContain('--textarea-min-rows:3;--textarea-max-rows:7');
	expect(html).toContain('aria-describedby="message-error message-note"');
	expect(html).toContain('>Draft</textarea>');
	expect(html).not.toContain('textarea="');
});

test('puts an icon before a single-line control and none before a textarea', () => {
	const search = renderToStaticMarkup(h(Input, { type: 'search', 'aria-label': 'Search', icon: h('svg', { id: 'search-icon' }) }));
	expect(search).toMatch(/<span aria-hidden="true"><svg id="search-icon"><\/svg><\/span><input[^>]*type="search"/);

	const area = renderToStaticMarkup(h(Input, { textarea: true, icon: h('svg', { id: 'area-icon' }) }));
	expect(area).not.toContain('area-icon');
	expect(area).not.toContain('icon=');
});

test('gives the byte size field, its input and its unit select the app classes', () => {
	const html = renderToStaticMarkup(h(ByteSizeInput, {
		value: 1024, onValueChange: () => {}, unitLabel: 'Unit', defaultUnit: 'KB',
		fieldClassName: 'app-field', className: 'app-input', selectClassName: 'app-select',
	}));
	expect(html).toMatch(/^<div class="[^"]*app-field">/);
	expect(html).toMatch(/<input[^>]*class="[^"]*app-input"[^>]*value="1"/);
	expect(html).toMatch(/<select class="[^"]*app-select"/);
});

describe('new controls', () => {
	const { Stepper } = require('../src/Stepper/Stepper');
	const { RangeSlider } = require('../src/RangeSlider/RangeSlider');
	const { Carousel } = require('../src/Carousel/Carousel');
	const { LoadingOverlay } = require('../src/LoadingOverlay/LoadingOverlay');

	test('stepper names its field and disables the step past a bound', () => {
		const html = renderToStaticMarkup(h(Stepper, { value: 1, min: 1, max: 5, unit: 'шт.' }));
		expect(html).toContain('aria-label="Количество"');
		expect(html).toMatch(/aria-label="Уменьшить"[^>]*disabled=""/);
		expect(html).not.toMatch(/aria-label="Увеличить"[^>]*disabled=""/);
		expect(html).toContain('value="1"');
		expect(html).toContain('шт.');
	});

	test('range slider keeps both bounds inside the limits', () => {
		const html = renderToStaticMarkup(h(RangeSlider, { min: 100, max: 900, value: [50, 1000], onChange: () => {}, label: 'Цена' }));
		expect(html.match(/type="range"/g)).toHaveLength(2);
		expect(html).toMatch(/aria-label="От"[^>]*value="100"|value="100"[^>]*aria-label="От"/);
		expect(html).toContain('--range-from:0%;--range-to:100%');
	});

	test('carousel marks the current slide and hides the others from screen readers', () => {
		const html = renderToStaticMarkup(h(Carousel, { index: 1, onIndexChange: () => {} }, h('img', { alt: 'a' }), h('img', { alt: 'b' })));
		expect(html).toContain('aria-roledescription="карусель"');
		expect(html.match(/aria-hidden="true"/g)).toHaveLength(1);
		expect(html).toMatch(/aria-label="Изображение 2 из 2" aria-current="true"/);
	});

	test('loading overlay marks the content busy only while active', () => {
		expect(renderToStaticMarkup(h(LoadingOverlay, { active: true }, 'List'))).toContain('aria-busy="true"');
		expect(renderToStaticMarkup(h(LoadingOverlay, { active: false }, 'List'))).not.toContain('aria-busy');
	});
});

test('renders a cursor list on the server with a link to the next page and the share seen', () => {
	const html = renderToStaticMarkup(h(InfiniteList, {
		as: 'ul', role: 'list', className: 'grid', hasMore: true, onLoadMore: () => undefined,
		nextHref: '/files/1?cursor=abc', loaded: 60, total: 240,
	}, h('li', null, 'First')));

	expect(html).toMatch(/^<ul role="list" class="grid"><li>First<\/li><\/ul>/);
	expect(html).toContain('href="/files/1?cursor=abc"');
	expect(html).toContain('Показано 60 из 240');
	expect(html).toContain('inline-size:25%');
	// Nothing to load or click until scripts run.
	expect(html).not.toContain('<button');

	const done = renderToStaticMarkup(h(InfiniteList, { hasMore: false, onLoadMore: () => undefined, nextHref: '/x?cursor=1' }));
	expect(done).not.toContain('cursor=1');
});

test('formats a phone without the country code but keeps an unfinished masked number in place', () => {
	expect(formatPhone('9001234567', 'RU')).toBe('+7 (900)-123-45-67');
	expect(formatPhone('89001234567', 'RU')).toBe('+7 (900)-123-45-67');
	// После Backspace в управляемом поле: 10 цифр вместе с кодом страны, сдвигать их нельзя.
	expect(formatPhone('+7 (903)-241-99-0', 'RU')).toBe('+7 (903)-241-99-0');
	expect(formatPhone('+1 (202) 555-012', 'US')).toBe('+1 (202) 555-012');
	expect(formatPhone('+49 30 1234567', undefined)).toBe('+49 30 1234567');
});

test('shortens the carousel markers past the limit, keeping the first, the last and those around the current one', () => {
	expect(visibleMarkers(8, 3, 10)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
	expect(visibleMarkers(78, 0, 10)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, null, 77]);
	expect(visibleMarkers(78, 40, 10)).toEqual([0, null, 38, 39, 40, 41, 42, 43, null, 77]);
	expect(visibleMarkers(78, 77, 10)).toEqual([0, null, 70, 71, 72, 73, 74, 75, 76, 77]);
	expect(visibleMarkers(11, 5, 10)).toEqual([0, null, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('formats player durations', () => {
	expect(formatDuration(7)).toBe('0:07');
	expect(formatDuration(750)).toBe('12:30');
	expect(formatDuration(3725)).toBe('1:02:05');
	expect(formatDuration(-3)).toBe('0:00');
});

test('renders a video player with the largest source, the known duration and a size choice', () => {
	const html = renderToStaticMarkup(h(VideoPlayer, {
		label: 'Ролик', duration: 41, poster: '/poster.jpg',
		sources: [{ url: '/720.mp4', size: 720 }, { url: '/1080.mp4', size: 1080 }],
	}));
	expect(html).toContain('aria-label="Ролик"');
	expect(html).toContain('ui-video-player-bar');
	expect(html).toContain('src="/1080.mp4"');
	expect(html).toContain('poster="/poster.jpg"');
	expect(html).toContain('0:00 из 0:41');
	expect(html).toMatch(/aria-pressed="true"[^>]*>1080p/);

	const single = renderToStaticMarkup(h(VideoPlayer, { label: 'Ролик', sources: [{ url: '/video.mp4' }] }));
	expect(single).not.toContain('Качество видео');
	expect(renderToStaticMarkup(h(VideoPlayer, { label: 'Ролик', sources: [] }))).toBe('');
});

test('links the video to where it lives on the poster and in the controls, pausing it first', () => {
	const html = renderToStaticMarkup(h(VideoPlayer, {
		label: 'Ролик', sources: [{ url: '/video.mp4' }],
		link: { href: 'https://files.test/abcd?file=1', label: 'Смотреть на Files', logo: h(FilesLogo) },
	}));
	expect(html.match(/href="https:\/\/files.test\/abcd\?file=1"/g)).toHaveLength(2);
	expect(html).toContain('target="_blank"');
	expect(html).toContain('aria-label="Смотреть на Files"');
	expect(html).toContain('Files</span>');
	expect(renderToStaticMarkup(h(VideoPlayer, { label: 'Ролик', sources: [{ url: '/video.mp4' }] }))).not.toContain('<a ');
});
