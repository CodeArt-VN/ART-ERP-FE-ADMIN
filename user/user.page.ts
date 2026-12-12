import { ApplicationUserService } from 'src/app/pages/ADMIN/.services/application-user.service';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NavController, ModalController, AlertController, LoadingController, PopoverController } from '@ionic/angular/lazy';
import { EnvService } from 'src/app/services/core/env.service';
import { PageBase } from 'src/app/page-base';
import { BRA_BranchProvider, SYS_AccountGroupProvider, SYS_TranslateProvider } from 'src/app/services/static/services.service';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environment';
import { ACCOUNT_ApplicationUserProvider } from 'src/app/services/custom/custom.service';

@Component({
	selector: 'app-user',
	templateUrl: 'user.page.html',
	styleUrls: ['user.page.scss'],
	changeDetection: ChangeDetectionStrategy.Eager,
	standalone: false,
})
export class UserPage extends PageBase {
	roleList: any = [];
	groupList: any = [];
	constructor(
		public applicationUserService: ApplicationUserService,
		public pageProvider: ACCOUNT_ApplicationUserProvider,
		public branchProvider: BRA_BranchProvider,
		public accountGroup: SYS_AccountGroupProvider,
		public modalController: ModalController,
		public popoverCtrl: PopoverController,
		public alertCtrl: AlertController,
		public loadingController: LoadingController,
		public env: EnvService,
		public navCtrl: NavController,
		public location: Location
	) {
		super();
	}
	preLoadData(event?: any): void {
		Promise.all([this.applicationUserService.getRoles(), this.accountGroup.read()]).then((values: any) => {
			if (values && values[0]) {
				this.roleList = values[0];
			}
			if (values[1] && values[1].data) {
				this.groupList = values[1].data;
			}
			super.preLoadData(event);
		});
	}

	loadedData(event) {
		this.items.forEach((i) => {
			i.Avatar = environment.staffAvatarsServer + i.Code + '.jpg';
		});
		super.loadedData(event);
	}
	archiveItems(publishEventCode = this.pageConfig.pageName) {
		if (this.pageConfig.canArchive) {
			if (this.query.IsDisabled) {
				this.applicationUserService.enableAccount(this.selectedItems.map((s) => s.Id).join(',')).then(() => {
					this.env.showMessage('Reopened {value} lines!', 'success', this.selectedItems.length);
				});
			} else {
				this.applicationUserService.disableAccount(this.selectedItems.map((s) => s.Id).join(',')).then(() => {
					this.env.showMessage('Archived {value} lines!', 'success', this.selectedItems.length);
				});
			}
			this.removeSelectedItems();
		}
	}
	delete(publishEventCode = this.pageConfig.pageName) {
		if (this.pageConfig.canDelete) {
			this.env
				.showPrompt(
					{
						code: 'You can not undo this action.',
						value: this.selectedItems.length,
					},
					null,
					{ code: 'Are you sure you want to delete the {value} selected item(s)?', value: this.selectedItems.length }
				)
				.then((_) => {
					this.env
						.showLoading('Please wait for a few moments', this.applicationUserService.deleteAccount(this.selectedItems.map((s) => s.Id).join(',')))
						.then((_) => {
							this.removeSelectedItems();
							this.env.showMessage('Deleted!', 'success');
							this.env.publishEvent({ Code: publishEventCode });
						})
						.catch((err) => {
							this.env.showMessage('DELETE_RESULT_FAIL', 'danger');
							console.log(err);
						});
				});
		}
	}
	async export(): Promise<void> {
		if (this.submitAttempt) return;
		this.submitAttempt = true;
		this.env
			.showLoading('Please wait for a few moments', this.applicationUserService.exportUsers(this.query))
			.then((response: any) => {
				this.downloadURLContent(response);
				this.submitAttempt = false;
			})
			.catch((err) => {
				this.submitAttempt = false;
			});
	}
	async import(event) {
		if (event.target.files.length == 0) return;
		this.env
			.showLoading('Please wait for a few moments', this.applicationUserService.importUsers(event.target.files[0]))
			.then((resp: any) => {
				this.refresh();
				if (resp.ErrorList && resp.ErrorList.length) {
					let message = '';
					for (let i = 0; i < resp.ErrorList.length && i <= 5; i++)
						if (i == 5) message += '<br> Còn nữa...';
						else {
							const e = resp.ErrorList[i];
							message += '<br> ' + e.Id + '. Tại dòng ' + e.Line + ': ' + e.Message;
						}
					this.env
						.showPrompt(
							{
								code: '{value} error(s) during import: {value1}',
								value: resp.ErrorList.length,
								value1: message,
							},
							'Do you want to review the items with errors?',
							'Data import error'
						)
						.then((_) => {
							this.downloadURLContent(resp.FileUrl);
						})
						.catch((e) => {});
				} else {
					this.env.showMessage('Import completed!', 'success');
				}
			})
			.catch((err) => {
				if (err.statusText == 'Conflict') {
					this.downloadURLContent(err._body);
				}
			});
	}

	lockAccount(i) {
		if (!i.LockoutEnabled) {
			this.env
				.showLoading('Please wait for a few moments', this.applicationUserService.disableAccount(i.Id))
				.then((res) => {
					this.env.showMessage('Locked', 'success');
					this.refresh();
				})
				.catch((err) => {
					console.log(err);
					this.env.showMessage(err, 'danger');
				});
		} else {
			this.env
				.showLoading('Please wait for a few moments', this.applicationUserService.enableAccount(i.Id))
				.then((res) => {
					this.env.showMessage('Unlocked', 'success');
					this.refresh();
				})
				.catch((err) => {
					console.log(err);
					this.env.showMessage(err, 'danger');
				});
		}
	}
}
