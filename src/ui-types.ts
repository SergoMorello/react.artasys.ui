export type UIComponent<T = unknown> = T & {
	brand?: 'ac' | 'as' | 'at' | 'dt';
};
export type NavigationLink = React.ElementType<
	Pick<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'className' | 'aria-label' | 'aria-current'>
	& { href: string }
>;
