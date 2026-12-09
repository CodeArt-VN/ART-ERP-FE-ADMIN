/** Account groups always load from API, independent of canViewAllData. */
export function resolveAccountGroupList(resp: any): any[] {
	return resp?.data || [];
}

/** Full form tree from API when canViewAllData; otherwise use the forms already on the user session. */
export function resolvePermissionFormSource(canViewAllData: boolean, apiForms: any[] | null | undefined, userForms: any[] | null | undefined): 'api' | 'user' {
	return canViewAllData && Array.isArray(apiForms) ? 'api' : 'user';
}
