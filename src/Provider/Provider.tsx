import type { ReactNode } from 'react';
import { ProviderContext } from './ProviderContext';
import type { UIComponent } from '../ui-types';

export interface ProviderProps extends UIComponent {
	children: ReactNode;
}

export const Provider = ({ children }: ProviderProps) => (
	<ProviderContext.Provider value={{}}>
		{children}
	</ProviderContext.Provider>
);
