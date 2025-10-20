"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { axiosClient } from "@/lib/axiosClient";
import type { ApiSuccess, MenuItemFlat, MenuItemNode } from "@/types/menu";

type RequestState<T> = {
	data: T | null;
	loading: boolean;
	error: string | null;
};

function useRequest<T>(factory: () => Promise<T>) {
	const [state, setState] = useState<RequestState<T>>({
		data: null,
		loading: false,
		error: null,
	});

	const isMountedRef = useRef(true);
	useEffect(() => {
		return () => {
			isMountedRef.current = false;
		};
	}, []);

	const getErrorMessage = (err: unknown): string => {
		if (err instanceof Error) return err.message;
		if (typeof err === "string") return err;
		try {
			return JSON.stringify(err);
		} catch {
			return "Failed";
		}
	};

	const execute = useCallback(async () => {
		setState((s) => ({ ...s, loading: true, error: null }));
		try {
			const data = await factory();
			if (isMountedRef.current) {
				setState({ data, loading: false, error: null });
			}
			return data;
		} catch (err: unknown) {
			if (isMountedRef.current) {
				setState((s) => ({
					...s,
					loading: false,
					error: getErrorMessage(err),
				}));
			}
			throw err;
		}
	}, [factory]);

	useEffect(() => {
		execute();
	}, [execute]);

	const refresh = useCallback(() => execute(), [execute]);

	return { ...state, refresh } as const;
}

export function useMenusFlat() {
	const factory = useCallback(async () => {
		const res = await axiosClient.get<ApiSuccess<MenuItemFlat[]>>("/api/menus");
		return res.data.data;
	}, []);

	return useRequest<MenuItemFlat[]>(factory);
}

export function useMenusHierarchy() {
	const factory = useCallback(async () => {
		const res = await axiosClient.get<ApiSuccess<MenuItemNode[]>>(
			"/api/menus/hierarchy"
		);
		return res.data.data;
	}, []);

	return useRequest<MenuItemNode[]>(factory);
}

export function useRootMenus() {
	const factory = useCallback(async () => {
		const res = await axiosClient.get<ApiSuccess<MenuItemFlat[]>>(
			"/api/menus/root"
		);
		return res.data.data;
	}, []);

	return useRequest<MenuItemFlat[]>(factory);
}

export function useMenuHierarchyById(id: number | null) {
	const factory = useCallback(async () => {
		if (!id) return null;
		const res = await axiosClient.get<ApiSuccess<MenuItemNode[]>>(
			`/api/menus/${id}/hierarchy`
		);
		return res.data.data;
	}, [id]);

	return useRequest<MenuItemNode[] | null>(factory);
}

export interface MenuDetailResponse extends MenuItemFlat {
	parent_data?: {
		id: number;
		uuid: string;
		name: string;
		code: string;
	};
	depth: number;
}

export async function getMenuDetail(id: number): Promise<MenuDetailResponse> {
	const res = await axiosClient.get<ApiSuccess<MenuDetailResponse>>(
		`/api/menus/${id}/detail`
	);
	return res.data.data;
}

export interface UpdateMenuPayload {
	parent_id?: number | null;
	name?: string;
	code?: string;
	description?: string | null;
	route?: string | null;
	icon?: string | null;
	order_index?: number;
	is_active?: boolean;
}

export interface CreateMenuPayload {
	parent_id: number | null;
	name: string;
	code: string;
	description?: string | null;
	route?: string | null;
	icon?: string | null;
	order_index: number;
	is_active: boolean;
}

export async function createMenu(
	payload: CreateMenuPayload
): Promise<MenuItemFlat> {
	const res = await axiosClient.post<ApiSuccess<MenuItemFlat>>(
		"/api/menus",
		payload
	);
	return res.data.data;
}

export async function updateMenu(
	id: number,
	payload: UpdateMenuPayload
): Promise<MenuItemFlat> {
	const res = await axiosClient.put<ApiSuccess<MenuItemFlat>>(
		`/api/menus/${id}`,
		payload
	);
	return res.data.data;
}

export async function deleteMenu(id: number): Promise<void> {
	await axiosClient.delete(`/api/menus/${id}`);
}

export function useBuildMenuTree(flat: MenuItemFlat[] | null) {
	return useMemo(() => {
		if (!flat) return null;
		const idToNode = new Map<number, MenuItemNode>();
		const roots: MenuItemNode[] = [];

		for (const item of flat) {
			idToNode.set(item.id, { ...item, children: [] });
		}

		for (const item of flat) {
			const node = idToNode.get(item.id)!;
			if (item.parent_id) {
				const parent = idToNode.get(item.parent_id);
				if (parent) {
					parent.children = parent.children || [];
					parent.children.push(node);
				} else {
					roots.push(node);
				}
			} else {
				roots.push(node);
			}
		}

		// sort by order_index at every level
		const sortRecursively = (nodes: MenuItemNode[]) => {
			nodes.sort((a, b) => a.order_index - b.order_index);
			for (const n of nodes) {
				if (n.children && n.children.length) sortRecursively(n.children);
			}
		};
		sortRecursively(roots);

		return roots;
	}, [flat]);
}

/**
 * Build breadcrumb path from current route
 * @param pathname - Current pathname (e.g., "/system/systems/menus")
 * @param flat - Flat menu data
 * @returns Array of breadcrumb items from root to current
 */
export function useBreadcrumb(pathname: string, flat: MenuItemFlat[] | null) {
	return useMemo(() => {
		if (!flat || !pathname) return [];

		// Find menu item that matches current pathname
		const currentItem = flat.find((item) => item.route === pathname);
		if (!currentItem) return [];

		// Build breadcrumb by tracing parent_id to root
		const breadcrumbs: MenuItemFlat[] = [];
		let current: MenuItemFlat | undefined = currentItem;

		while (current) {
			breadcrumbs.unshift(current);
			if (current.parent_id) {
				current = flat.find((item) => item.id === current?.parent_id);
			} else {
				current = undefined;
			}
		}

		return breadcrumbs;
	}, [pathname, flat]);
}
