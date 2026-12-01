import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { ResourcesComponent } from '@components/resources/resources.component';

@NgModule({
  declarations: [ResourcesComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: ResourcesComponent }])]
})
export class ResourcesModule {}
