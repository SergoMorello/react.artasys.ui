import { Dropdown as DropdownBase } from './Dropdown';
import { DropdownItem } from './DropdownItem';

export type { DropdownProps } from './Dropdown';
export type { DropdownItemProps, TChildrenAction } from './DropdownItem';
export { DropdownItem };

/** `Dropdown` with `Dropdown.Item`. */
export const Dropdown = Object.assign(DropdownBase, { Item: DropdownItem });
