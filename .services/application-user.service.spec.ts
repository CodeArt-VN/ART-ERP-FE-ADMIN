import { ApplicationUserService } from './application-user.service';

describe('ApplicationUserService', () => {
	function svcWith(connect: jasmine.Spy) {
		return new ApplicationUserService({ connect } as any);
	}

	it('getRoles hits Account/GetRoles', async () => {
		const connect = jasmine.createSpy('connect').and.returnValue({ toPromise: () => Promise.resolve([]) });
		await svcWith(connect).getRoles();
		expect(connect).toHaveBeenCalledWith('GET', 'Account/GetRoles', null);
	});

	it('enable/disable/delete account use Account paths', async () => {
		const connect = jasmine.createSpy('connect').and.returnValue({ toPromise: () => Promise.resolve(null) });
		const svc = svcWith(connect);
		await svc.enableAccount(1);
		await svc.disableAccount('2,3');
		await svc.deleteAccount(9);
		expect(connect).toHaveBeenCalledWith('PUT', 'Account/EnableAccount/1', null);
		expect(connect).toHaveBeenCalledWith('PUT', 'Account/DisableAccount/2,3', null);
		expect(connect).toHaveBeenCalledWith('PUT', 'Account/DeleteAccount/9', null);
	});
});
