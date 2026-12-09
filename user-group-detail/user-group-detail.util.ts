/** Clone branch/job-title rows for the user-group title-position picker. Only TitlePosition leaves are selectable. */
export function prepareTitlePositionOptions(source: any[] | null | undefined, excludeIds: Array<number | string> | null | undefined = []): any[] {
	const excluded = new Set((excludeIds || []).filter((id) => id != null && id !== ''));
	return (source || []).map((item) => {
		const row = { ...item };
		row.disabled = row.Type != 'TitlePosition' || excluded.has(row.Id);
		return row;
	});
}

/** Resolve ng-select change payload (full item or bindValue id) to a title-position row. */
export function resolveTitlePositionSelection(selection: any, options: any[] | null | undefined): any | null {
	if (selection == null || selection === '') return null;
	if (typeof selection === 'object') return selection;
	return (options || []).find((p) => p.Id == selection) || null;
}

/** Saved title positions only (ignore draft add rows). */
export function savedTitlePositionCount(rows: any[] | null | undefined): number {
	return (rows || []).filter((row) => row && !row.isAdd && row.Id).length;
}

/** Insert a new group-table row at the top. */
export function prependGroupRow<T>(rows: T[] | null | undefined, row: T): T[] {
	const list = rows || [];
	list.unshift(row);
	return list;
}

/** Draft add-row that was never saved — delete without confirm. */
export function isUnsavedGroupRow(row: { isAdd?: boolean; Id?: number | string } | null | undefined): boolean {
	return !!row && (!!row.isAdd || !row.Id);
}
