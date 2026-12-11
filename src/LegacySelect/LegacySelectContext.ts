import { createContext, type MutableRefObject, type ReactNode } from 'react';

export type LegacySelectContextValue = {
	selected: string;
	/** Set once an option has given the select its initial title. */
	emptyValue: MutableRefObject<boolean>;
	setSelect: (value: string) => void;
	setSelected: (value: string) => void;
	setTitle: (title: ReactNode) => void;
};

export const LegacySelectContext = createContext<LegacySelectContextValue>({
	selected: '',
	emptyValue: { current: false },
	setSelect: () => {},
	setSelected: () => {},
	setTitle: () => {},
});
