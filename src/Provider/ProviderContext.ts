import { createContext } from "react";

export interface ProviderContextValue {
	/** The confirmation dialog is already rendered by `Provider` */
	confirmation?: boolean;
}

export const ProviderContext = createContext<ProviderContextValue>({});
