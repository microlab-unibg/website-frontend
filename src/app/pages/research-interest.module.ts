import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { ResearchInterestComponent } from '@components/research-interest/research-interest.component';

@NgModule({
  declarations: [ResearchInterestComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: ResearchInterestComponent }])]
})
export class ResearchInterestModule {}
