import { Injectable } from '@angular/core';
import { CommonService } from 'src/app/services/core/common.service';

@Injectable({ providedIn: 'root' })
export class ApplicationUserService {
	constructor(public commonService: CommonService) {}

	importUsers(file: File) {
		return this.commonService.import(
			{
				postImport: {
					method: 'UPLOAD',
					url: () => 'ACCOUNT/ApplicationUsers/Import',
				},
			},
			file
		);
	}

	getMyIP() {
		return this.commonService.connect('GET', 'Account/MyIP', null).toPromise();
	}

	getRoles() {
		return this.commonService.connect('GET', 'Account/GetRoles', null).toPromise();
	}

	exportUsers(query?: any) {
		return this.commonService.connect('DOWNLOAD', 'ACCOUNT/ApplicationUsers/Export', query).toPromise();
	}

	disableAccount(id: number | string) {
		return this.commonService.connect('PUT', 'Account/DisableAccount/' + id, null).toPromise();
	}

	enableAccount(id: number | string) {
		return this.commonService.connect('PUT', 'Account/EnableAccount/' + id, null).toPromise();
	}

	deleteAccount(id: number | string) {
		return this.commonService.connect('PUT', 'Account/DeleteAccount/' + id, null).toPromise();
	}
}