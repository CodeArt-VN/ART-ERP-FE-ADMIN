import { catchError, distinctUntilChanged, map, merge, switchMap, tap } from 'rxjs/operators';
import { from, of, Subject } from 'rxjs';
import { Component, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { NavController, ModalController, LoadingController, AlertController } from '@ionic/angular/lazy';
import { PageBase } from 'src/app/page-base';
import { ActivatedRoute } from '@angular/router';
import { EnvService } from 'src/app/services/core/env.service';
import { CRM_ContactProvider, SYS_BranchInGroupProvider, SYS_UserInGroupProvider } from 'src/app/services/static/services.service';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { CommonService } from 'src/app/services/core/common.service';
import { ApplicationUserService } from 'src/app/pages/ADMIN/.services/application-user.service';
import { SYS_AccountGroupService } from 'src/app/pages/SYS/.services/sys-account-group.service';
import { ACCOUNT_ApplicationUserProvider } from 'src/app/services/custom/custom.service';
import { environment } from 'src/environments/environment';
import { isUnsavedGroupRow, prepareTitlePositionOptions, prependGroupRow, resolveTitlePositionSelection, savedTitlePositionCount } from './user-group-detail.util';

@Component({
	selector: 'app-user-group-detail',
	templateUrl: './user-group-detail.page.html',
	styleUrls: ['./user-group-detail.page.scss'],
	changeDetection: ChangeDetectionStrategy.Eager,
	standalone: false,
})
export class UserGroupDetailPage extends PageBase {
	noCheckDirty = false;

	roleDataSource: any;
	titlePositions: any[] = [];
	isOpenTitlePosition = false;
	roleSelected: string;
	constructor(
		public pageProvider: SYS_AccountGroupService,
		public branchInGroupProvider: SYS_BranchInGroupProvider,
		public applicationUserService: ApplicationUserService,
		public accountUserProvider: ACCOUNT_ApplicationUserProvider,
		public userInGroupProvider: SYS_UserInGroupProvider,
		public env: EnvService,
		public navCtrl: NavController,
		public route: ActivatedRoute,
		public modalController: ModalController,
		public contactProvider: CRM_ContactProvider,
		public alertCtrl: AlertController,
		public formBuilder: FormBuilder,
		public cdr: ChangeDetectorRef,
		public loadingController: LoadingController,
		public commonService: CommonService
	) {
		super();
		this.pageConfig.isDetailPage = true;
		this.formGroup = formBuilder.group({
			IDBranch: [''],
			Id: new FormControl({ value: '', disabled: true }),
			Name: ['', Validators.required],
			Code: ['', Validators.required],
			Type: ['', Validators.required],
			Remark: [''],
			IDUser: [''],
			IsDisabled: new FormControl({ value: '', disabled: true }),
			IsDeleted: new FormControl({ value: '', disabled: true }),
			CreatedBy: new FormControl({ value: '', disabled: true }),
			CreatedDate: new FormControl({ value: '', disabled: true }),
			ModifiedBy: new FormControl({ value: '', disabled: true }),
			ModifiedDate: new FormControl({ value: '', disabled: true }),
		});
	}

	preLoadData(event?: any): void {
		Promise.all([this.applicationUserService.getRoles()]).then((values) => {
			this.roleDataSource = values[0];
			const dataTitlePosition = prepareTitlePositionOptions(this.env.jobTitleList);
			this.buildFlatTree(dataTitlePosition, [], false).then((resp: any) => {
				this.titlePositions = resp;
			});
			super.preLoadData(null);
		});
	}

	loadAnItem(event = null) {
		this.id = typeof this.id == 'string' ? parseInt(this.id) : this.id;

		if (this.id) {
			this.pageProvider
				.getAnItemByQuery({ Id: this.id })
				.then((ite: any) => {
					this.item = ite;
					this.loadedData(event);
				})
				.catch((err) => {
					console.log(err);

					if ((err.status = 404)) {
						this.nav('not-found', 'back');
					} else {
						this.item = null;
						this.loadedData(event);
					}
				});
		} else if (this.id == 0) {
			if (!this.item) this.item = {};

			Object.assign(this.item, this.DefaultItem);
			this.loadedData(event);
		} else {
			this.loadedData(event);
		}
	}

	loadedData(event?: any, ignoredFromGroup?: boolean): void {
		super.loadedData(event, ignoredFromGroup);
		if (!this.item.TitlePosition) {
			this.item.TitlePosition = [];
		} else {
			this.item.TitlePosition.forEach((i) => {
				i.isAdd = false;
			});
		}
		if (!this.item.UserAccount) {
			this.item.UserAccount = [];
		} else {
			this.item.UserAccount.forEach((i) => {
				i.Avatar = environment.staffAvatarsServer + i.Code + '.jpg';
				i.isAdd = false;
			});
		}
		if (this.item?.Type && this.item?.Type == 'STAFF') {
			this.isOpenTitlePosition = true;
		} else {
			this.isOpenTitlePosition = false;
		}
		this.syncTypeEditState();
		this.roleSelected = this.formGroup.get('Type').value;
	}

	changeType(e) {
		if (e.Name == 'STAFF') {
			this.isOpenTitlePosition = true;
		} else {
			this.isOpenTitlePosition = false;
		}
		this.roleSelected = e.Name;
		this.formGroup.controls.Type.setValue(e.Name);
		this.formGroup.controls.Type.markAsDirty();
		this.saveChange();
	}

	addTitlePosition(): void {
		if (this.item.TitlePosition.some((row) => row.isAdd)) {
			return;
		}

		const existedIds = this.item.TitlePosition.filter((row) => !row.isAdd && row.IDBranch).map((row) => row.IDBranch);
		const newRow: any = {
			Id: 0,
			IDAccountGroup: this.item.Id,
			IDBranch: null,
			Name: '',
			isAdd: true,
		};
		newRow._formGroup = this.formBuilder.group({
			Id: new FormControl({ value: 0, disabled: true }),
			IDAccountGroup: [newRow.IDAccountGroup],
			IDBranch: [null],
			_TitlePositionDataSource: [prepareTitlePositionOptions(this.titlePositions, existedIds)],
		});
		prependGroupRow(this.item.TitlePosition, newRow);
	}

	closeAddTitlePosition(row = null) {
		if (row) {
			row.isAdd = false;
		}
		if (!row || row.Id === 0) {
			this.item.TitlePosition = this.item.TitlePosition.filter((e) => e.Id !== 0);
		}
	}

	changeTitlePosition(e, fg) {
		const selected = resolveTitlePositionSelection(e, this.titlePositions);
		const idBranch = selected?.Id;
		if (this.submitAttempt || idBranch == null || idBranch === '') {
			return;
		}

		this.submitAttempt = true;
		const id = fg.controls.Id.value ?? 0;
		this.branchInGroupProvider
			.save({
				IDBranch: idBranch,
				IDAccountGroup: this.item.Id,
				Id: id,
			})
			.then((resp: any) => {
				if (!id) {
					this.closeAddTitlePosition({ Id: 0, isAdd: true });
					prependGroupRow(this.item.TitlePosition, {
						Id: resp.Id,
						Name: selected?.Name,
						IDAccountGroup: resp.IDAccountGroup,
						IDBranch: resp.IDBranch,
						isAdd: false,
					});
				} else {
					const item = this.item.TitlePosition.find((i) => i.Id == id);
					if (item) {
						item.Name = selected?.Name;
						item.IDBranch = idBranch;
					}
				}
				this.syncTypeEditState();
				this.cdr.detectChanges();
				this.env.showMessage('Saving completed!', 'success');
				this.submitAttempt = false;
			})
			.catch(() => {
				this.env.showMessage('Cannot save, please try again', 'danger');
				this.submitAttempt = false;
			});
	}

	removeTitlePosition(item) {
		if (isUnsavedGroupRow(item)) {
			this.item.TitlePosition = this.item.TitlePosition.filter((row) => row !== item);
			this.syncTypeEditState();
			return;
		}

		let groups = this.item.TitlePosition;
		let index = groups.findIndex((i) => i == item);
		this.env.showPrompt('Are you sure you want to delete?', null, 'Delete 1 row').then((_) => {
			this.branchInGroupProvider.delete(item).then(() => {
				groups.splice(index, 1);
				this.syncTypeEditState();
			});
		});
	}

	addUserAccount(): void {
		if (this.item.UserAccount.some((row) => row.isAdd)) {
			return;
		}

		let newUser: any = {
			Id: 0,
			IDAccountGroup: this.item.Id,
			Avatar: environment.staffAvatarsServer + '.jpg',
			IDUser: null,
			_User: {
				FullName: '',
				UserName: '',
			},
			isAdd: true,
		};

		let existedUsers = this.item.UserAccount.map((user) => user.IDUser);
		let searchInput$ = new Subject<string>();
		let group = this.formBuilder.group({
			Id: new FormControl({ value: newUser.Id, disabled: true }),
			_UserSearchLoading: [false],
			existedUsers: [existedUsers],
			_UserSearchInput: [searchInput$],
			_UserDataSource: [
				of([]).pipe(
					merge(
						searchInput$.pipe(
							distinctUntilChanged(),
							tap(() => group.controls._UserSearchLoading.setValue(true)),
							switchMap((term) => {
								return from(
									this.accountUserProvider.read({
										SortBy: ['Id_desc'],
										Take: 20,
										Skip: 0,
										Keyword: term,
										Role: this.roleSelected,
										Id_ne: group.controls.existedUsers.value.length > 0 ? group.controls.existedUsers.value : [],
									})
								).pipe(
									map((items) => items['data']),
									catchError(() => of([])),
									tap(() => group.controls._UserSearchLoading.setValue(false))
								);
							})
						)
					)
				),
			],
			Avatar: [newUser.Avatar],
			IDAccountGroup: [newUser.IDAccountGroup],
			IDUser: [newUser.IDUser],
		});
		newUser._formGroup = group;
		prependGroupRow(this.item.UserAccount, newUser);
	}

	closeAddUserAccount(row) {
		row.isAdd = false;
		if (row.Id === 0) {
			this.item.UserAccount = this.item.UserAccount.filter((e) => e.Id !== 0);
		} else {
			row.isAdd = false;
		}
	}

	changeUserAccount(e, fg) {
		if (this.submitAttempt == false) {
			this.submitAttempt = true;
			let user = {
				IDAccountGroup: this.item.Id,
				IDUser: e.Id,
				Id: fg.controls.Id.value ?? 0,
				_User: {
					FullName: e.FullName,
					UserName: e.UserName,
				},
				Avatar: environment.staffAvatarsServer + e.Code + '.jpg',
			};
			this.userInGroupProvider
				.save(user)
				.then((resp: any) => {
					if (!user.Id) {
						this.closeAddUserAccount(user);
						resp._User = user._User;
						resp.Avatar = user.Avatar;
						resp.isAdd = false;
						prependGroupRow(this.item.UserAccount, resp);
					}
					this.env.publishEvent({ Code: 'account-group' });
					this.env.showMessage('Saving completed!', 'success');
					this.submitAttempt = false;
				})
				.catch((err) => {
					this.env.showMessage('Cannot save, please try again', 'danger');
					this.submitAttempt = false;
				});
		}
	}

	removeUserAccount(item) {
		if (isUnsavedGroupRow(item)) {
			this.item.UserAccount = this.item.UserAccount.filter((row) => row !== item);
			return;
		}

		let groups = this.item.UserAccount;
		let index = groups.findIndex((i) => i == item);
		this.env.showPrompt('Are you sure you want to delete?', null, 'Delete 1 row').then((_) => {
			this.userInGroupProvider.delete(item).then((result) => {
				groups.splice(index, 1);
				this.env.publishEvent({ Code: 'account-group' });
			});
		});
	}

	async saveChange() {
		super.saveChange2();
	}

	savedChange(savedItem = null, form = this.formGroup) {
		super.savedChange(savedItem, form);
		this.item = savedItem;
		this.loadedData();
	}

	private syncTypeEditState() {
		if (savedTitlePositionCount(this.item?.TitlePosition) > 0 || !this.pageConfig.canEdit) {
			this.formGroup.get('Type').disable();
		} else {
			this.formGroup.get('Type').enable();
		}
	}
}
