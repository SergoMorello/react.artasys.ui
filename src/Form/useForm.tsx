import { useState, FunctionComponent } from "react";
import type { TError } from "./types";
import styles from "./style.module.scss";
import {
	useForm as useHookForm,
	UseFormReturn,
	UseFormProps,
	RegisterOptions,
	FieldValues,
	FieldPath,
} from "react-hook-form";

type TuseErrors<TFieldValues extends FieldValues = FieldValues> = UseFormReturn<TFieldValues> & {
	GlobalError: FunctionComponent;
	setErrors: (e: TError<TFieldValues>) => void;
};

export const useForm = <TFieldValues extends FieldValues = FieldValues>(options?: UseFormProps<TFieldValues>): TuseErrors<TFieldValues> => {
	const [globalError, setGlobalError] = useState<TError<TFieldValues> | null>();

	const form = useHookForm<TFieldValues>({
		reValidateMode: "onChange",
		...options,
	});

	const register = <TFieldName extends FieldPath<TFieldValues>>(
		name: TFieldName,
		options?: RegisterOptions<TFieldValues, TFieldName>
	) => {
		const inputRegister = form.register<TFieldName>(name, options);
		const onChange = (e: { target: any; type?: any }) => {
			setGlobalError(null);
			form.clearErrors(name);
			return inputRegister.onChange(e);
		};
		const errors = form?.formState.errors;

		return {
			...inputRegister,
			onChange,
			error: errors?.[name]?.message?.toString(),
		};
	};

	const setErrors = (e: TError<TFieldValues>) => {
		if (e.errors) {
			Object.keys(e.errors).forEach((field) =>
				form.setError(field as FieldPath<TFieldValues>, { message: e.errors?.[field]?.[0] })
			);
		} else {
			setGlobalError(e);
		}
	};

	const GlobalError = () => (
		<>{globalError && !globalError.errors && <div role="alert" className={styles["global-error"]}>{globalError.message}</div>}</>
	);

	return {
		...form,
		register,
		GlobalError,
		setErrors,
	};
};

export const validate = {
	email: {
		pattern: {
			value: /\S+@\S+\.\S+/,
			message: "Неверный адрес электронной почты",
		},
	},
};
