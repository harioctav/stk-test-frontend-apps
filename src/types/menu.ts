export interface MenuItemFlat {
	id: number;
	uuid: string;
	parent_id: number | null;
	name: string;
	code: string;
	description: string | null;
	route: string | null;
	icon: string | null;
	order_index: number;
	level: number;
	is_active: boolean;
	created_at: string;
	updated_at: string;
	created_by: string | null;
	updated_by: string | null;
}

export interface ApiSuccess<T> {
	success: boolean;
	message: string;
	data: T;
}

export interface MenuItemNode extends Omit<MenuItemFlat, "parent_id"> {
	parent_id: number | null;
	children?: MenuItemNode[];
}
