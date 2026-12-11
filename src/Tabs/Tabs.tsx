import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { NavigationLink } from '../ui-types';
import styles from './style.module.scss';

export interface PanelTab {
	id: string;
	label: ReactNode;
	content: ReactNode;
	badge?: ReactNode;
	anchors?: readonly string[];
	anchorPrefix?: string;
	onActivate?: () => void;
}

export interface LinkTab {
	href: string;
	label: ReactNode;
	badge?: ReactNode;
	also?: readonly string[];
	exact?: boolean;
}

interface TabsBaseProps {
	label: string;
	nested?: boolean;
	className?: string;
}

export interface PanelTabsProps extends TabsBaseProps {
	tabs: readonly PanelTab[];
	value?: string;
	defaultValue?: string;
	onChange?: (id: string) => void;
	keepMounted?: boolean;
	syncHash?: boolean;
}

export interface LinkTabsProps extends TabsBaseProps {
	tabs: readonly LinkTab[];
	path: string;
	linkComponent?: NavigationLink;
	children?: ReactNode;
}

export type TabsProps = PanelTabsProps | LinkTabsProps;
const rail = (nested?: boolean, className?: string) => [styles.rail, nested && styles.nested, className].filter(Boolean).join(' ');

const normalizePath = (path: string) => path.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
const matchPath = (path: string, addresses: readonly string[], exact?: boolean) => {
	const matches = addresses.map(normalizePath).filter(address => path === address
		|| (!exact && address !== '/' && path.startsWith(`${address}/`)));
	return Math.max(-1, ...matches.map(address => address.length));
};

const LinkTabs = ({ tabs, label, nested, className, path, linkComponent: Link = 'a', children }: LinkTabsProps) => {
	const currentPath = normalizePath(path);
	let active: LinkTab | undefined;
	let best = -1;
	for (const tab of tabs) {
		const score = matchPath(currentPath, [tab.href, ...tab.also ?? []], tab.exact);
		if (score > best) {
			best = score;
			active = tab;
		}
	}
	return <>
		<nav className={rail(nested, className)} aria-label={label}>
			{tabs.map(tab => <Link key={tab.href} href={tab.href} className={styles.tab}
				aria-current={active === tab ? (currentPath === normalizePath(tab.href) ? 'page' : 'true') : undefined}>
				{tab.label}{tab.badge}
			</Link>)}
		</nav>
		{children !== undefined && <div className={styles.panel}>{children}</div>}
	</>;
};

const readHash = () => {
	const hash = window.location.hash.slice(1);
	try {
		return decodeURIComponent(hash);
	} catch {
		return hash;
	}
};

export const selectTab = (id: string) => {
	if (typeof window === 'undefined') return;
	const url = new URL(window.location.href);
	url.hash = encodeURIComponent(id);
	window.history.replaceState(window.history.state, '', url);
	window.dispatchEvent(new HashChangeEvent('hashchange'));
};

const PanelTabs = ({
	tabs, label, nested, className, keepMounted, value, defaultValue, onChange, syncHash = false,
}: PanelTabsProps) => {
	const instanceId = useId();
	const buttons = useRef<Array<HTMLButtonElement | null>>([]);
	const panels = useRef<HTMLDivElement>(null);
	const [selected, setSelected] = useState(defaultValue);
	const [focused, setFocused] = useState<string>();
	const [hash, setHash] = useState('');
	const anchoredTab = hash
		? tabs.find(tab => tab.id === hash) ?? tabs.find(tab => tab.anchors?.includes(hash)
			|| (tab.anchorPrefix && hash.startsWith(tab.anchorPrefix)))
		: undefined;
	const active = tabs.find(tab => tab.id === (value ?? anchoredTab?.id ?? selected)) ?? tabs[0];
	const activeId = active?.id;
	const onActivate = active?.onActivate;

	useEffect(() => {
		if (!syncHash) return;
		const update = () => setHash(readHash());
		update();
		window.addEventListener('hashchange', update);
		window.addEventListener('popstate', update);
		return () => {
			window.removeEventListener('hashchange', update);
			window.removeEventListener('popstate', update);
		};
	}, [syncHash]);

	useEffect(() => {
		if (!syncHash || !hash || hash === activeId) return;
		const target = document.getElementById(hash);
		if (target && panels.current?.contains(target) && !target.closest('[hidden]')) {
			target.scrollIntoView({ block: 'nearest' });
		}
	}, [syncHash, hash, activeId]);

	useEffect(() => {
		onActivate?.();
	}, [activeId, onActivate]);

	const moveFocus = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
		const direction = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
		const targets = {
			ArrowLeft: (index - direction + tabs.length) % tabs.length,
			ArrowRight: (index + direction + tabs.length) % tabs.length,
			Home: 0,
			End: tabs.length - 1,
		};
		if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
			event.preventDefault();
			buttons.current[targets[event.key]]?.focus();
		}
	};

	const activate = (id: string) => {
		setSelected(id);
		onChange?.(id);
		if (syncHash && value === undefined && readHash() !== id) selectTab(id);
	};

	return <>
		<div role="tablist" aria-label={label} className={rail(nested, className)}
			onBlur={event => {
				if (!event.currentTarget.contains(event.relatedTarget)) setFocused(undefined);
			}}>
			{tabs.map((tab, index) => <button key={tab.id} type="button" ref={element => { buttons.current[index] = element; }}
				className={styles.tab} role="tab" id={`${instanceId}-tab-${tab.id}`}
				aria-controls={`${instanceId}-panel-${tab.id}`} aria-selected={tab.id === activeId}
				tabIndex={tab.id === (focused ?? activeId) ? 0 : -1}
				onFocus={() => setFocused(tab.id)} onKeyDown={event => moveFocus(event, index)}
				onClick={() => activate(tab.id)}>
				{tab.label}{tab.badge}
			</button>)}
		</div>
		<div ref={panels} className={styles.panels}>
			{tabs.map(tab => <div key={tab.id} role="tabpanel" className={styles.panel}
				id={`${instanceId}-panel-${tab.id}`} aria-labelledby={`${instanceId}-tab-${tab.id}`}
				hidden={tab.id !== activeId} tabIndex={0}>
				{(keepMounted || tab.id === activeId) && tab.content}
			</div>)}
		</div>
	</>;
};

export const Tabs = (props: TabsProps) => 'path' in props ? <LinkTabs {...props} /> : <PanelTabs {...props} />;
