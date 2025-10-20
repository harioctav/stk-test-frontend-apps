"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
	useRootMenus,
	useMenuHierarchyById,
	useMenusFlat,
	useBreadcrumb,
	getMenuDetail,
	createMenu,
	updateMenu,
	deleteMenu,
	type MenuDetailResponse,
	type CreateMenuPayload,
	type UpdateMenuPayload,
} from "@/hooks/useMenus";
import { MenuItemNode } from "@/types/menu";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function MenusPage() {
	const pathname = usePathname();
	const { data: flat, refresh: refreshFlat } = useMenusFlat();
	const breadcrumbs = useBreadcrumb(pathname, flat);

	const { data: rootMenus, loading: loadingRoots } = useRootMenus();
	const [selectedRootId, setSelectedRootId] = useState<number | null>(null);
	const {
		data: hierarchy,
		loading: loadingHierarchy,
		refresh: refreshHierarchy,
	} = useMenuHierarchyById(selectedRootId);
	const [expanded, setExpanded] = useState<Set<number>>(new Set());

	// State untuk selected menu di tree
	const [selectedMenuId, setSelectedMenuId] = useState<number | null>(null);
	const [menuDetail, setMenuDetail] = useState<MenuDetailResponse | null>(null);
	const [loadingDetail, setLoadingDetail] = useState(false);
	const [saving, setSaving] = useState(false);

	// State untuk create menu
	const [showCreateForm, setShowCreateForm] = useState(false);
	const [createParentId, setCreateParentId] = useState<number | null>(null);

	// Auto-select first root menu when data loads
	useEffect(() => {
		if (rootMenus && rootMenus.length > 0 && !selectedRootId) {
			setSelectedRootId(rootMenus[0].id);
		}
	}, [rootMenus, selectedRootId]);

	// Initialize expanded state with root nodes
	useEffect(() => {
		if (!hierarchy) return;
		const roots = new Set<number>();
		hierarchy.forEach((n) => roots.add(n.id));
		setExpanded(roots);
	}, [hierarchy]);

	// Fetch menu detail when selected
	useEffect(() => {
		if (!selectedMenuId) {
			setMenuDetail(null);
			return;
		}

		const fetchDetail = async () => {
			setLoadingDetail(true);
			try {
				const detail = await getMenuDetail(selectedMenuId);
				setMenuDetail(detail);
			} catch (error) {
				console.error("Failed to fetch menu detail:", error);
				setMenuDetail(null);
			} finally {
				setLoadingDetail(false);
			}
		};

		fetchDetail();
	}, [selectedMenuId]);

	const expandAll = () => {
		if (!hierarchy) return;
		const all = new Set<number>();
		const walk = (nodes: MenuItemNode[]) => {
			for (const n of nodes) {
				all.add(n.id);
				if (n.children?.length) walk(n.children);
			}
		};
		walk(hierarchy);
		setExpanded(all);
	};

	const collapseAll = () => {
		if (!hierarchy) return;
		const roots = new Set<number>();
		hierarchy.forEach((n) => roots.add(n.id));
		setExpanded(roots);
	};

	const toggle = (id: number) => {
		setExpanded((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};

	const handleSelectMenu = (id: number) => {
		setSelectedMenuId(id);
		setShowCreateForm(false); // Hide create form when selecting existing menu
	};

	const handleShowCreateForm = (parentId: number | null = null) => {
		setCreateParentId(parentId);
		setShowCreateForm(true);
		// Keep selectedMenuId if creating submenu to show parent info
		if (parentId === null) {
			setSelectedMenuId(null);
			setMenuDetail(null);
		}
	};

	const handleCancelCreate = () => {
		setShowCreateForm(false);
		setCreateParentId(null);
	};

	const handleCreateMenu = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		setSaving(true);
		try {
			const formData = new FormData(e.currentTarget);
			const payload: CreateMenuPayload = {
				parent_id: createParentId,
				name: formData.get("name") as string,
				code: formData.get("code") as string,
				description: (formData.get("description") as string) || null,
				route: (formData.get("route") as string) || null,
				icon: (formData.get("icon") as string) || null,
				order_index: Number(formData.get("order_index")),
				is_active: formData.get("is_active") === "true",
			};

			const newMenu = await createMenu(payload);
			alert(`Menu "${newMenu.name}" created successfully!`);

			// Reset form
			setShowCreateForm(false);
			setCreateParentId(null);

			// Refresh data
			await Promise.all([refreshFlat(), refreshHierarchy()]);
		} catch (error) {
			console.error("Failed to create menu:", error);
			alert("Failed to create menu. Please try again.");
		} finally {
			setSaving(false);
		}
	};

	const handleUpdateMenu = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!menuDetail) return;

		setSaving(true);
		try {
			const formData = new FormData(e.currentTarget);
			const payload: UpdateMenuPayload = {
				parent_id: formData.get("parent_id")
					? Number(formData.get("parent_id"))
					: null,
				name: formData.get("name") as string,
				code: formData.get("code") as string,
				description: (formData.get("description") as string) || null,
				route: (formData.get("route") as string) || null,
				icon: (formData.get("icon") as string) || null,
				order_index: Number(formData.get("order_index")),
				is_active: formData.get("is_active") === "true",
			};

			await updateMenu(menuDetail.id, payload);
			alert("Menu updated successfully!");

			// Refresh data
			await Promise.all([refreshFlat(), refreshHierarchy()]);

			// Refresh menu detail
			const updatedDetail = await getMenuDetail(menuDetail.id);
			setMenuDetail(updatedDetail);
		} catch (error) {
			console.error("Failed to update menu:", error);
			alert("Failed to update menu. Please try again.");
		} finally {
			setSaving(false);
		}
	};

	const handleDeleteMenu = async () => {
		if (!menuDetail) return;

		const confirmed = confirm(
			`Are you sure you want to delete "${menuDetail.name}"?`
		);
		if (!confirmed) return;

		setSaving(true);
		try {
			await deleteMenu(menuDetail.id);
			alert("Menu deleted successfully!");

			// Clear selection
			setSelectedMenuId(null);
			setMenuDetail(null);

			// Refresh data
			await Promise.all([refreshFlat(), refreshHierarchy()]);
		} catch (error) {
			console.error("Failed to delete menu:", error);
			alert("Failed to delete menu. Please try again.");
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="p-6">
			{/* Header with Breadcrumb */}
			<div className="mb-6">
				<h1 className="text-2xl font-bold">
					{breadcrumbs.length > 0
						? breadcrumbs[breadcrumbs.length - 1].name
						: "Menus"}
				</h1>
				{breadcrumbs.length > 0 ? (
					<Breadcrumb items={breadcrumbs} className="mt-1" />
				) : (
					<p className="text-foreground/60 text-sm">Loading...</p>
				)}
			</div>

			{/* Root Menu Selector with Add Button */}
			<div className="mb-6 flex items-end gap-3">
				<div className="flex-1 max-w-md">
					<label htmlFor="root-menu" className="block text-sm font-medium mb-2">
						Select Root Menu
					</label>
					<select
						id="root-menu"
						value={selectedRootId || ""}
						onChange={(e) => setSelectedRootId(Number(e.target.value))}
						disabled={loadingRoots}
						className="w-full px-4 py-2 rounded-lg border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
					>
						{loadingRoots ? (
							<option>Loading...</option>
						) : (
							rootMenus?.map((menu) => (
								<option key={menu.id} value={menu.id}>
									{menu.name} ({menu.code})
								</option>
							))
						)}
					</select>
				</div>
				<button
					onClick={() => handleShowCreateForm(null)}
					className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium flex items-center gap-2"
				>
					<span className="text-xl leading-none">+</span>
					Add Root Menu
				</button>
			</div>

			{/* Grid Layout: Tree on left, Form on right */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Hierarchy Tree */}
				<div className="border border-foreground/10 rounded-xl p-6">
					<div className="flex items-center justify-between mb-4">
						<h2 className="text-xl font-bold">Menu Hierarchy</h2>
						<div className="flex gap-2">
							<button
								onClick={expandAll}
								disabled={!hierarchy || loadingHierarchy}
								className="px-3 py-1.5 rounded bg-foreground/10 hover:bg-foreground/20 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
							>
								Expand All
							</button>
							<button
								onClick={collapseAll}
								disabled={!hierarchy || loadingHierarchy}
								className="px-3 py-1.5 rounded bg-foreground/10 hover:bg-foreground/20 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
							>
								Collapse All
							</button>
						</div>
					</div>

					{loadingHierarchy && (
						<div className="space-y-2">
							{Array.from({ length: 8 }).map((_, i) => (
								<div
									key={i}
									className="h-8 bg-foreground/10 rounded animate-pulse"
								/>
							))}
						</div>
					)}

					{!loadingHierarchy && hierarchy && hierarchy.length > 0 && (
						<div className="max-h-[600px] overflow-auto">
							<ul className="space-y-1 text-sm">
								{hierarchy.map((node) => (
									<TreeNode
										key={node.id}
										node={node}
										level={0}
										expanded={expanded}
										onToggle={toggle}
										selectedId={selectedMenuId}
										onSelect={handleSelectMenu}
										onAddSubmenu={handleShowCreateForm}
									/>
								))}
							</ul>
						</div>
					)}

					{!loadingHierarchy && (!hierarchy || hierarchy.length === 0) && (
						<div className="text-center text-foreground/60 py-8">
							No hierarchy data available
						</div>
					)}
				</div>

				{/* Menu Detail / Create Form */}
				<div className="border border-foreground/10 rounded-xl p-6">
					<h2 className="text-xl font-bold mb-4">
						{showCreateForm
							? "Create New Menu"
							: selectedMenuId
							? "Menu Detail"
							: "Menu Management"}
					</h2>

					{!showCreateForm && !selectedMenuId && (
						<div className="text-center text-foreground/60 py-12">
							Select a menu from the tree to view details or click &quot;Add
							Root Menu&quot; to create new menu
						</div>
					)}

					{/* CREATE FORM */}
					{showCreateForm && (
						<form
							onSubmit={handleCreateMenu}
							className="space-y-4 max-h-[600px] overflow-auto"
						>
							{/* Parent Info */}
							{createParentId && (
								<div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
									<p className="text-sm">
										<span className="font-medium">Creating submenu under:</span>{" "}
										{menuDetail?.name || `ID: ${createParentId}`}
									</p>
								</div>
							)}

							{/* Name */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Name <span className="text-red-500">*</span>
								</label>
								<input
									type="text"
									name="name"
									required
									placeholder="Enter menu name"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-green-500"
								/>
							</div>

							{/* Code */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Code <span className="text-red-500">*</span>
								</label>
								<input
									type="text"
									name="code"
									required
									placeholder="unique_menu_code"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-green-500"
								/>
								<p className="text-xs text-foreground/60 mt-1">
									Must be unique
								</p>
							</div>

							{/* Description */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Description
								</label>
								<textarea
									name="description"
									rows={3}
									placeholder="Optional description"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-green-500"
								/>
							</div>

							{/* Route */}
							<div>
								<label className="block text-sm font-medium mb-1">Route</label>
								<input
									type="text"
									name="route"
									placeholder="/path/to/page"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-green-500"
								/>
							</div>

							{/* Icon */}
							<div>
								<label className="block text-sm font-medium mb-1">Icon</label>
								<input
									type="text"
									name="icon"
									placeholder="icon-name"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-green-500"
								/>
							</div>

							{/* Order Index */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Order Index <span className="text-red-500">*</span>
								</label>
								<input
									type="number"
									name="order_index"
									required
									min="1"
									defaultValue="1"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-green-500"
								/>
							</div>

							{/* Is Active */}
							<div>
								<label className="block text-sm font-medium mb-1">Status</label>
								<select
									name="is_active"
									defaultValue="true"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-green-500"
								>
									<option value="true">Active</option>
									<option value="false">Inactive</option>
								</select>
							</div>

							{/* Action Buttons */}
							<div className="flex gap-3 pt-4">
								<button
									type="submit"
									disabled={saving}
									className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
								>
									{saving ? "Creating..." : "Create Menu"}
								</button>
								<button
									type="button"
									onClick={handleCancelCreate}
									disabled={saving}
									className="px-4 py-2 border border-foreground/20 rounded-lg hover:bg-foreground/5 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
								>
									Cancel
								</button>
							</div>
						</form>
					)}

					{loadingDetail && !showCreateForm && (
						<div className="space-y-4">
							{Array.from({ length: 6 }).map((_, i) => (
								<div key={i} className="space-y-2">
									<div className="h-4 w-24 bg-foreground/10 rounded animate-pulse" />
									<div className="h-10 bg-foreground/10 rounded animate-pulse" />
								</div>
							))}
						</div>
					)}

					{/* UPDATE FORM */}
					{!loadingDetail && !showCreateForm && menuDetail && (
						<form
							onSubmit={handleUpdateMenu}
							className="space-y-4 max-h-[600px] overflow-auto"
						>
							{/* Menu ID (Read-only) */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Menu ID
								</label>
								<input
									type="text"
									value={menuDetail.uuid}
									readOnly
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-foreground/5 text-foreground/60 text-sm"
								/>
							</div>

							{/* Depth (Read-only) */}
							<div>
								<label className="block text-sm font-medium mb-1">Depth</label>
								<input
									type="text"
									value={menuDetail.depth}
									readOnly
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-foreground/5 text-foreground/60"
								/>
							</div>

							{/* Parent Data (Read-only) */}
							{menuDetail.parent_data && (
								<div>
									<label className="block text-sm font-medium mb-1">
										Parent Data
									</label>
									<input
										type="text"
										value={menuDetail.parent_data.name}
										readOnly
										className="w-full px-3 py-2 rounded border border-foreground/20 bg-foreground/5 text-foreground/60"
									/>
								</div>
							)}

							{/* Name */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Name <span className="text-red-500">*</span>
								</label>
								<input
									type="text"
									name="name"
									defaultValue={menuDetail.name}
									required
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							{/* Code */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Code <span className="text-red-500">*</span>
								</label>
								<input
									type="text"
									name="code"
									defaultValue={menuDetail.code}
									required
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							{/* Description */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Description
								</label>
								<textarea
									name="description"
									defaultValue={menuDetail.description || ""}
									rows={3}
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							{/* Route */}
							<div>
								<label className="block text-sm font-medium mb-1">Route</label>
								<input
									type="text"
									name="route"
									defaultValue={menuDetail.route || ""}
									placeholder="/path/to/page"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							{/* Icon */}
							<div>
								<label className="block text-sm font-medium mb-1">Icon</label>
								<input
									type="text"
									name="icon"
									defaultValue={menuDetail.icon || ""}
									placeholder="icon-name"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							{/* Order Index */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Order Index <span className="text-red-500">*</span>
								</label>
								<input
									type="number"
									name="order_index"
									defaultValue={menuDetail.order_index}
									required
									min="1"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							{/* Parent ID */}
							<div>
								<label className="block text-sm font-medium mb-1">
									Parent ID (null for root)
								</label>
								<input
									type="number"
									name="parent_id"
									defaultValue={menuDetail.parent_id || ""}
									placeholder="Leave empty for root"
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							{/* Is Active */}
							<div>
								<label className="block text-sm font-medium mb-1">Status</label>
								<select
									name="is_active"
									defaultValue={menuDetail.is_active ? "true" : "false"}
									className="w-full px-3 py-2 rounded border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
								>
									<option value="true">Active</option>
									<option value="false">Inactive</option>
								</select>
							</div>

							{/* Action Buttons */}
							<div className="flex gap-3 pt-4">
								<button
									type="submit"
									disabled={saving}
									className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
								>
									{saving ? "Saving..." : "Save"}
								</button>
								<button
									type="button"
									onClick={handleDeleteMenu}
									disabled={saving}
									className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
								>
									Delete
								</button>
							</div>
						</form>
					)}
				</div>
			</div>
		</div>
	);
}

function TreeNode({
	node,
	level,
	expanded,
	onToggle,
	selectedId,
	onSelect,
	onAddSubmenu,
}: {
	node: MenuItemNode;
	level: number;
	expanded: Set<number>;
	onToggle: (id: number) => void;
	selectedId: number | null;
	onSelect: (id: number) => void;
	onAddSubmenu: (parentId: number) => void;
}) {
	const isExpanded = expanded.has(node.id);
	const hasChildren = node.children && node.children.length > 0;
	const isSelected = selectedId === node.id;

	return (
		<li>
			<div className="py-1 group" style={{ paddingLeft: level * 16 }}>
				<div
					className={`flex items-center gap-2 cursor-pointer rounded px-2 py-1 -ml-2 transition-colors ${
						isSelected ? "bg-blue-500 text-white" : "hover:bg-foreground/5"
					}`}
					onClick={() => onSelect(node.id)}
				>
					{hasChildren ? (
						<button
							onClick={(e) => {
								e.stopPropagation();
								onToggle(node.id);
							}}
							className={`w-5 h-5 grid place-items-center rounded flex-shrink-0 ${
								isSelected ? "hover:bg-blue-600" : "hover:bg-foreground/10"
							}`}
						>
							<svg
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className={`${
									isExpanded ? "rotate-90" : ""
								} transition-transform`}
							>
								<path d="M9 6l6 6-6 6" />
							</svg>
						</button>
					) : (
						<span className="w-5 flex-shrink-0" />
					)}
					<div className="flex items-center gap-2 flex-wrap flex-1">
						<span className="font-medium">{node.name}</span>
						<span
							className={`text-xs ${
								isSelected ? "text-blue-100" : "text-foreground/50"
							}`}
						>
							({node.code})
						</span>
						{node.route && (
							<span
								className={`text-xs ${
									isSelected ? "text-blue-100" : "text-blue-500"
								}`}
							>
								{node.route}
							</span>
						)}
						<span
							className={`text-xs px-2 py-0.5 rounded ${
								isSelected
									? "bg-white/20 text-white"
									: node.is_active
									? "bg-green-500/20 text-green-600"
									: "bg-red-500/20 text-red-600"
							}`}
						>
							{node.is_active ? "Active" : "Inactive"}
						</span>
					</div>
					{/* Add Submenu Button */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							onAddSubmenu(node.id);
						}}
						className={`w-6 h-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ${
							isSelected ? "opacity-100" : ""
						}`}
						title="Add Submenu"
					>
						<span className="text-lg leading-none">+</span>
					</button>
				</div>
			</div>
			{hasChildren && (
				<ul className={`${isExpanded ? "block" : "hidden"}`}>
					{node.children?.map((child) => (
						<TreeNode
							key={child.id}
							node={child}
							level={level + 1}
							expanded={expanded}
							onToggle={onToggle}
							selectedId={selectedId}
							onSelect={onSelect}
							onAddSubmenu={onAddSubmenu}
						/>
					))}
				</ul>
			)}
		</li>
	);
}
