import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular/lazy';

import { HelpPage } from './help.page';

describe('FormPage', () => {
	let component: HelpPage;
	let fixture: ComponentFixture<HelpPage>;

	beforeEach(waitForAsync(() => {
		TestBed.configureTestingModule({
			declarations: [HelpPage],
			imports: [IonicModule.forRoot()],
		}).compileComponents();

		fixture = TestBed.createComponent(HelpPage);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}));

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
