import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbDropdownModule, NgbModalModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '../shared/shared.module';
import { AuthGuard } from '../guard/auth.guard';
import { ThesisProposalsComponent } from '@components/thesis-proposals/thesis-proposals.component';
import { ThesisFormComponent } from '@components/thesis-form/thesis-form.component';

/** Lazy chunk: holds the Supabase client, so visitors of other pages never download it. */
@NgModule({
  declarations: [ThesisProposalsComponent, ThesisFormComponent],
  imports: [
    SharedModule,
    FormsModule,
    NgbDropdownModule,
    NgbTooltipModule,
    NgbModalModule,
    RouterModule.forChild([
      { path: '', component: ThesisProposalsComponent },
      { path: 'thesis-form', component: ThesisFormComponent, canActivate: [AuthGuard] }
    ])
  ]
})
export class ThesisModule {}
