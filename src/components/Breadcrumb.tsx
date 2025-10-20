"use client";

import Link from "next/link";
import type { MenuItemFlat } from "@/types/menu";

interface BreadcrumbProps {
	items: MenuItemFlat[];
	className?: string;
}

export function Breadcrumb({ items, className = "" }: BreadcrumbProps) {
	if (items.length === 0) {
		return null;
	}

	return (
		<nav
			className={`flex items-center gap-2 text-sm text-foreground/60 ${className}`}
			aria-label="Breadcrumb"
		>
			{items.map((item, index) => (
				<div key={item.id} className="flex items-center gap-2">
					{index > 0 && <span aria-hidden="true">»</span>}
					{item.route ? (
						<Link
							href={item.route}
							className="hover:text-foreground transition-colors"
						>
							{item.name}
						</Link>
					) : (
						<span>{item.name}</span>
					)}
				</div>
			))}
		</nav>
	);
}
