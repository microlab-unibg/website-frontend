import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { SharedModule } from './shared/shared.module';
import { AppComponent } from './app.component';
import { NavbarComponent } from '@components/navbar/navbar.component';
import { FooterComponent } from '@components/footer/footer.component';
import { HomeComponent } from '@components/home/home.component';
import { PeopleCarouselComponent } from '@components/people-carousel/people-carousel.component';
import { PersonCardComponent } from '@components/person-card/person-card.component';
import { WorkInProgressComponent } from '@components/work-in-progress/work-in-progress.component';
import { UnauthorizedComponent } from '@components/unauthorized/unauthorized.component';

// Only the home page and the shell are in the initial bundle; the other pages are lazy modules in ./pages.
// GapsOnIceComponent and GiroEComponent are kept in the repo but not routed (re-enable them in a lazy module if needed).
@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    FooterComponent,
    HomeComponent,
    PeopleCarouselComponent,
    PersonCardComponent,
    WorkInProgressComponent,
    UnauthorizedComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    SharedModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
