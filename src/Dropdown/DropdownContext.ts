import { createContext } from "react";

export type TChildrenAction = {
	close: () => void;
};

export const DropdownContext = createContext<TChildrenAction>({
	close: () => {}
});
