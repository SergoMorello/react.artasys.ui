import { format, type Track } from '@react-input/mask';

export type PhoneRegion = 'RU' | 'US' | 'EU';

export const phoneFormats = {
	RU: { code: '7', prefix: /^[78]/, mask: '+_ (___)-___-__-__', placeholder: '+7 (900)-000-00-00' },
	US: { code: '1', prefix: /^1/, mask: '+_ (___) ___-____', placeholder: '+1 (202) 555-0123' },
};

export const phoneReplacement = { _: /\d/ };

export const getPhoneFormat = (region?: PhoneRegion) => region === 'RU' || region === 'US' ? phoneFormats[region] : undefined;

export const formatPhone = (value: string, region?: PhoneRegion): string => {
	const phoneFormat = getPhoneFormat(region);
	let digits = value.replace(/\D/g, '');
	if (!phoneFormat || !digits) return value;
	// Значение с «+» уже содержит код страны: это номер в маске, возможно недописанный (после Backspace
	// в управляемом поле остаётся 10 цифр). Код дописывается только к номеру без него, например 9001234567.
	const international = value.trimStart().startsWith('+');
	if (digits.length === 11 && phoneFormat.prefix.test(digits)) digits = phoneFormat.code + digits.slice(1);
	else if (digits.length === 10 && !international) digits = phoneFormat.code + digits;
	return format(digits, { mask: phoneFormat.mask, replacement: phoneReplacement });
};

export const samePhone = (a: string, b: string) => a.replace(/\D/g, '') === b.replace(/\D/g, '');

export const trackPhone = ({ inputType, data, value, selectionStart, selectionEnd }: Parameters<Track>[0],
	phoneFormat: ReturnType<typeof getPhoneFormat>): ReturnType<Track> => {
	if (!phoneFormat || selectionStart > 1) return;
	if (selectionEnd < value.length) return false;
	if (inputType !== 'insert') return;

	const digits = data.replace(/\D/g, '');
	const { code, prefix } = phoneFormat;
	if (!digits) return false;
	if (data.trimStart().startsWith('+')) return digits.startsWith(code) && digits.length <= 11 ? digits : false;
	if (digits.length === 11 || (digits.length === 1 && prefix.test(digits))) {
		return prefix.test(digits) ? code + digits.slice(1) : false;
	}
	return digits.length <= 10 ? code + digits : false;
};
