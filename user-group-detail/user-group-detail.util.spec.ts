import { isUnsavedGroupRow, prepareTitlePositionOptions, prependGroupRow, resolveTitlePositionSelection, savedTitlePositionCount } from './user-group-detail.util';

describe('prepareTitlePositionOptions', () => {
	it('returns empty array for nullish input', () => {
		expect(prepareTitlePositionOptions(null)).toEqual([]);
		expect(prepareTitlePositionOptions(undefined)).toEqual([]);
		expect(prepareTitlePositionOptions([])).toEqual([]);
	});

	it('disables non-TitlePosition and keeps TitlePosition selectable', () => {
		const source = [
			{ Id: 1, Name: 'Company', Type: 'Company', disabled: false },
			{ Id: 12, Name: 'Sales', Type: 'Department' },
			{ Id: 21, Name: 'Manager', Type: 'TitlePosition', disabled: true },
		];

		const result = prepareTitlePositionOptions(source);

		expect(result).toEqual([
			{ Id: 1, Name: 'Company', Type: 'Company', disabled: true },
			{ Id: 12, Name: 'Sales', Type: 'Department', disabled: true },
			{ Id: 21, Name: 'Manager', Type: 'TitlePosition', disabled: false },
		]);
		expect(source[0].disabled).toBe(false);
		expect(source[2].disabled).toBe(true);
	});

	it('disables TitlePosition ids already in the group', () => {
		const source = [
			{ Id: 21, Name: 'Manager', Type: 'TitlePosition' },
			{ Id: 20, Name: 'Staff', Type: 'TitlePosition' },
		];
		const result = prepareTitlePositionOptions(source, [21]);
		expect(result[0].disabled).toBe(true);
		expect(result[1].disabled).toBe(false);
	});
});

describe('resolveTitlePositionSelection', () => {
	const options = [
		{ Id: 20, Name: 'Staff', Type: 'TitlePosition' },
		{ Id: 21, Name: 'Manager', Type: 'TitlePosition' },
	];

	it('returns null for empty selection', () => {
		expect(resolveTitlePositionSelection(null, options)).toBeNull();
		expect(resolveTitlePositionSelection('', options)).toBeNull();
	});

	it('returns object selection as-is', () => {
		expect(resolveTitlePositionSelection(options[0], options)).toBe(options[0]);
	});

	it('resolves bindValue id to option row', () => {
		expect(resolveTitlePositionSelection(21, options)).toEqual(options[1]);
		expect(resolveTitlePositionSelection(999, options)).toBeNull();
	});
});

describe('savedTitlePositionCount', () => {
	it('counts only persisted rows', () => {
		expect(savedTitlePositionCount(null)).toBe(0);
		expect(
			savedTitlePositionCount([
				{ Id: 1, isAdd: false },
				{ Id: 0, isAdd: true },
				{ Id: 2 },
			])
		).toBe(2);
	});
});

describe('prependGroupRow', () => {
	it('inserts the new row at the top', () => {
		const rows = [{ Id: 1 }, { Id: 2 }];
		const draft = { Id: 0, isAdd: true };
		expect(prependGroupRow(rows, draft)[0]).toBe(draft);
		expect(rows.map((r) => r.Id)).toEqual([0, 1, 2]);
	});

	it('works with empty or null lists', () => {
		const draft = { Id: 0 };
		expect(prependGroupRow([], draft)).toEqual([draft]);
		expect(prependGroupRow(null, draft)).toEqual([draft]);
	});
});

describe('isUnsavedGroupRow', () => {
	it('detects draft / unsaved rows', () => {
		expect(isUnsavedGroupRow({ Id: 0, isAdd: true })).toBe(true);
		expect(isUnsavedGroupRow({ Id: 0 })).toBe(true);
		expect(isUnsavedGroupRow({ Id: 5, isAdd: true })).toBe(true);
		expect(isUnsavedGroupRow({ Id: 5, isAdd: false })).toBe(false);
		expect(isUnsavedGroupRow(null)).toBe(false);
	});
});
