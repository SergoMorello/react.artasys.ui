import { NativeSelect } from '../NativeSelect/NativeSelect';
import { EditableSelect } from './EditableSelect';
import { CheckboxSelect } from './CheckboxSelect';

/** Native `Select` with `Select.Editable` and `Select.Checkbox`. */
export const Select = Object.assign(NativeSelect, { Editable: EditableSelect, Checkbox: CheckboxSelect });
