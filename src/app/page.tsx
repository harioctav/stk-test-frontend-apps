"use client";

import { useEffect, useState } from "react";
import { useRootMenus, useMenuHierarchyById } from "@/hooks/useMenus";
import { MenuItemNode } from "@/types/menu";

export default function Home() {
	const { data: rootMenus, loading: loadingRoots } = useRootMenus();
	const [selectedRootId, setSelectedRootId] = useState<number | null>(null);
	const { data: hierarchy, loading: loadingHierarchy } =
		useMenuHierarchyById(selectedRootId);
	const [expanded, setExpanded] = useState<Set<number>>(new Set());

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

	return (
		<div className="p-8 lg:p-12">
			<div className="mb-8">
				<h1 className="text-4xl font-bold mb-2">Menu Hierarchy Preview</h1>
				<p className="text-foreground/60">
					Select a root menu to view its hierarchy
				</p>
			</div>

			{/* Root Menu Selector */}
			<div className="mb-6">
				<label htmlFor="root-menu" className="block text-sm font-medium mb-2">
					Select Root Menu
				</label>
				<select
					id="root-menu"
					value={selectedRootId || ""}
					onChange={(e) => setSelectedRootId(Number(e.target.value))}
					disabled={loadingRoots}
					className="w-full md:w-96 px-4 py-2 rounded-lg border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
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

			{/* Hierarchy Tree */}
			<div className="border border-foreground/10 rounded-xl p-6">
				<div className="flex items-center justify-between mb-4">
					<h2 className="text-xl font-bold">Hierarchy Tree</h2>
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
						{Array.from({ length: 6 }).map((_, i) => (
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
		</div>
	);
}

function TreeNode({
	node,
	level,
	expanded,
	onToggle,
}: {
	node: MenuItemNode;
	level: number;
	expanded: Set<number>;
	onToggle: (id: number) => void;
}) {
	const isExpanded = expanded.has(node.id);
	const hasChildren = node.children && node.children.length > 0;

	return (
		<li>
			<div className="py-1" style={{ paddingLeft: level * 16 }}>
				<div className="flex items-center gap-2">
					{hasChildren ? (
						<button
							onClick={() => onToggle(node.id)}
							className="w-5 h-5 grid place-items-center rounded hover:bg-foreground/10 flex-shrink-0"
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
					<div className="flex items-center gap-2 flex-wrap">
						<span className="font-medium">{node.name}</span>
						<span className="text-foreground/50 text-xs">({node.code})</span>
						{node.route && (
							<span className="text-blue-500 text-xs">{node.route}</span>
						)}
						<span
							className={`text-xs px-2 py-0.5 rounded ${
								node.is_active
									? "bg-green-500/20 text-green-600"
									: "bg-red-500/20 text-red-600"
							}`}
						>
							{node.is_active ? "Active" : "Inactive"}
						</span>
					</div>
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
						/>
					))}
				</ul>
			)}
		</li>
	);
}
