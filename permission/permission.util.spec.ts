import { resolveAccountGroupList, resolvePermissionFormSource } from './permission.util';

describe('resolveAccountGroupList', () => {
	it('returns data array from API response', () => {
		expect(resolveAccountGroupList({ data: [{ Id: 1, Name: 'Staff' }] })).toEqual([{ Id: 1, Name: 'Staff' }]);
	});

	it('returns empty array when response has no data', () => {
		expect(resolveAccountGroupList(null)).toEqual([]);
		expect(resolveAccountGroupList({})).toEqual([]);
	});
});

describe('resolvePermissionFormSource', () => {
	it('uses api forms only when canViewAllData and api data exists', () => {
		expect(resolvePermissionFormSource(true, [{ Id: 1 }], [])).toBe('api');
		expect(resolvePermissionFormSource(false, [{ Id: 1 }], [])).toBe('user');
		expect(resolvePermissionFormSource(true, null, [])).toBe('user');
	});
});
