export const amountPattern = String.raw`\d+(?: \d{3})*(?:[.,]\d{1,2})?`;

export const normalizeAmount = (value: string) => value.replace(/\s/g, '').replace(',', '.');

export const formatAmount = (value: string) => {
	const raw = value.replace(/\s/g, '');
	if (!/^\d*(?:[.,]\d*)?$/.test(raw)) return value;

	const integer = raw.split(/[.,]/, 1)[0];
	const fraction = raw.slice(integer.length);
	const grouped = integer.replace(/\B(?=(\d{3})+$)/g, ' ');
	return (fraction.length > 1 ? grouped || '0' : grouped) + fraction;
};
