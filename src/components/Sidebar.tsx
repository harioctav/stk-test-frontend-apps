"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMenusHierarchy } from "@/hooks/useMenus";
import type { MenuItemNode } from "@/types/menu";
import { usePathname } from "next/navigation";

function MenuIcon({ name }: { name: string | null }) {
	if (!name) return <span className="w-4" />;
	const cls = "w-4 h-4 text-white";
	switch (name) {
		case "settings":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
					<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c0 .66.39 1.26 1 1.51H21a2 2 0 0 1 0 4h-.09c-.61.25-1 .85-1 1.49Z" />
				</svg>
			);
		case "database":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<ellipse cx="12" cy="5" rx="9" ry="3" />
					<path d="M3 5v6c0 1.657 4.03 3 9 3s9-1.343 9-3V5" />
					<path d="M3 11v6c0 1.657 4.03 3 9 3s9-1.343 9-3v-6" />
				</svg>
			);
		case "code":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M16 18l6-6-6-6" />
					<path d="M8 6l-6 6 6 6" />
				</svg>
			);
		case "file-plus":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
					<path d="M14 2v6h6" />
					<path d="M12 18v-6" />
					<path d="M9 15h6" />
				</svg>
			);
		case "plus-square":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<rect x="3" y="3" width="18" height="18" rx="2" />
					<path d="M12 8v8" />
					<path d="M8 12h8" />
				</svg>
			);
		case "plus-circle":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<circle cx="12" cy="12" r="10" />
					<path d="M12 8v8" />
					<path d="M8 12h8" />
				</svg>
			);
		case "user":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M20 21a8 8 0 1 0-16 0" />
					<circle cx="12" cy="7" r="4" />
				</svg>
			);
		case "user-plus":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M20 21a8 8 0 1 0-16 0" />
					<circle cx="8" cy="7" r="4" />
					<path d="M19 8v6" />
					<path d="M16 11h6" />
				</svg>
			);
		case "users-cog":
		case "users":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
					<circle cx="9" cy="7" r="4" />
					<path d="M23 21v-2a4 4 0 0 0-3-3.87" />
					<path d="M16 3.13a4 4 0 0 1 0 7.75" />
				</svg>
			);
		case "file-text":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
					<path d="M14 2v6h6" />
					<path d="M16 13H8" />
					<path d="M16 17H8" />
					<path d="M10 9H8" />
				</svg>
			);
		case "menu":
		case "list":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M4 6h16M4 12h16M4 18h16" />
				</svg>
			);
		case "check-circle":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<circle cx="12" cy="12" r="10" />
					<path d="M9 12l2 2 4-4" />
				</svg>
			);
		case "edit":
			return (
				<svg
					className={cls}
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M12 20h9" />
					<path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
				</svg>
			);
		default:
			return <span className="w-4" />;
	}
}

export default function Sidebar() {
	const [isOpen, setIsOpen] = useState(true);
	const { data: hierarchy, loading, error, refresh } = useMenusHierarchy();
	const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

	// Expand parents of the active route by default
	const pathname = usePathname();
	useEffect(() => {
		if (!hierarchy) return;
		const toExpand = new Set<number>();
		const dfs = (nodes: MenuItemNode[], parents: number[]) => {
			for (const n of nodes) {
				const isActive = !!(
					n.route &&
					pathname &&
					pathname.startsWith(n.route)
				);
				if (isActive) {
					parents.forEach((id) => toExpand.add(id));
					toExpand.add(n.id);
				}
				if (n.children && n.children.length)
					dfs(n.children, [...parents, n.id]);
			}
		};
		dfs(hierarchy, []);
		if (toExpand.size === 0) hierarchy.forEach((n) => toExpand.add(n.id));
		setExpandedIds(toExpand);
	}, [hierarchy, pathname]);

	const toggleExpand = (id: number) => {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};

	const renderNode = (node: MenuItemNode, level: number) => {
		const hasChildren = !!node.children && node.children.length > 0;
		const isExpanded = expandedIds.has(node.id);
		const isActive = !!(
			node.route &&
			pathname &&
			pathname.startsWith(node.route)
		);

		return (
			<li key={node.id}>
				<div
					className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
						isActive
							? "bg-white/15 text-white"
							: "text-white/90 hover:bg-white/10"
					}`}
					style={{ paddingLeft: 12 + level * 12 }}
				>
					{hasChildren ? (
						<button
							aria-label={isExpanded ? "Collapse" : "Expand"}
							onClick={() => toggleExpand(node.id)}
							className="p-1 rounded hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
						>
							<svg
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
								className={`transition-transform ${
									isExpanded ? "rotate-90" : "rotate-0"
								}`}
							>
								<path
									d="M9 6l6 6-6 6"
									stroke="white"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</button>
					) : (
						<span className="w-6" />
					)}

					<MenuIcon name={node.icon || null} />
					{node.route ? (
						<Link
							href={node.route}
							className="flex-1 flex items-center gap-2 min-w-0"
							onClick={() => {
								if (typeof window !== "undefined" && window.innerWidth < 1024)
									setIsOpen(false);
							}}
						>
							<span
								className={`truncate font-medium text-sm ${
									isActive ? "text-white" : ""
								}`}
							>
								{node.name}
							</span>
						</Link>
					) : (
						<span className="flex-1 truncate font-medium text-sm">
							{node.name}
						</span>
					)}
				</div>

				{hasChildren && isExpanded && (
					<ul className="mt-1">
						{node.children!.map((child) => renderNode(child, level + 1))}
					</ul>
				)}
			</li>
		);
	};

	return (
		<>
			{/* Sidebar */}
			<aside
				className={`
			  fixed lg:static inset-y-0 left-0 z-40
			  w-60 rounded-r-3xl lg:rounded-3xl shadow-xl lg:shadow-2xl lg:m-4 lg:ring-1 lg:ring-black/10
			  transform transition-transform duration-300 ease-in-out
			  ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
			  flex flex-col
			`}
				style={{ backgroundColor: "#0051AF" }}
			>
				{/* Logo/Brand + Toggle */}
				<div className="py-6 px-5 border-b border-white/10">
					<div className="flex items-center gap-3">
						<Image
							src="/logo.svg"
							alt="Logo"
							width={40}
							height={40}
							onError={(e) => {
								// Fallback if logo doesn't exist
								e.currentTarget.style.display = "none";
							}}
						/>
						<div className="leading-[14px]">
							<p className="text-white text-[12px] font-semibold">Solusi</p>
							<p className="text-white text-[12px] font-semibold">Teknologi</p>
							<p className="text-white text-[12px] font-semibold">Kreatif</p>
						</div>
						<button
							onClick={() => setIsOpen(!isOpen)}
							className="ml-auto p-2 rounded-md hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/30 shrink-0"
							aria-label="Toggle sidebar"
						>
							<Image
								src="/icons/menu_open.svg"
								alt="Toggle menu"
								width={24}
								height={24}
							/>
						</button>
					</div>
				</div>

				{/* Navigation Menu (API) */}
				<nav className="flex-1 p-4 overflow-y-auto">
					{loading && (
						<div className="space-y-2">
							{Array.from({ length: 6 }).map((_, i) => (
								<div
									key={i}
									className="h-7 bg-white/10 rounded animate-pulse"
								/>
							))}
						</div>
					)}
					{error && (
						<div className="text-sm text-red-200 bg-red-500/20 border border-red-400/40 p-3 rounded">
							<div className="font-semibold">Failed to load menus</div>
							<div className="opacity-80">{error}</div>
							<button onClick={refresh} className="mt-2 text-white underline">
								Retry
							</button>
						</div>
					)}
					{hierarchy && (
						<ul className="space-y-1">
							{hierarchy.map((node) => renderNode(node, 0))}
						</ul>
					)}
				</nav>

				{/* User Profile Section */}
				<div className="p-4 border-t border-white/10">
					<div className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
						<div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold">
							U
						</div>
						<div className="flex-1">
							<p className="font-medium text-sm text-white">User Name</p>
							<p className="text-xs text-white/70">user@example.com</p>
						</div>
					</div>
				</div>
			</aside>
		</>
	);
}
