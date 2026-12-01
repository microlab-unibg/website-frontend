import { Injectable, NgModule } from '@angular/core';
import { PreloadingStrategy, Route, RouterModule, Routes } from '@angular/router';
import { Observable, of, timer, switchMap } from 'rxjs';
import { HomeComponent } from '@components/home/home.component';
import { WorkInProgressComponent } from '@components/work-in-progress/work-in-progress.component';
import { UnauthorizedComponent } from '@components/unauthorized/unauthorized.component';

/** Preloads lazy pages shortly after start-up (instant navigation), except routes marked preload: false. */
@Injectable({ providedIn: 'root' })
export class IdlePreloading implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    return route.data?.['preload'] === false ? of(null) : timer(1500).pipe(switchMap(load));
  }
}

const routes: Routes = [
  { path: 'home', component: HomeComponent, title: 'Microlab - Università degli Studi di Bergamo' },
  {
    path: 'research-interest',
    loadChildren: () => import('./pages/research-interest.module').then(m => m.ResearchInterestModule),
    title: 'Research interest - Microlab UniBG'
  },
  {
    path: 'thesis-proposals',
    loadChildren: () => import('./pages/thesis.module').then(m => m.ThesisModule),
    title: 'Thesis proposals - Microlab UniBG'
  },
  {
    path: 'resources',
    loadChildren: () => import('./pages/resources.module').then(m => m.ResourcesModule),
    title: 'Resources - Microlab UniBG'
  },
  {
    path: 'admin',
    loadChildren: () => import('./pages/admin.module').then(m => m.AdminModule),
    data: { preload: false },
    title: 'Admin - Microlab UniBG'
  },
  { path: 'work-in-progress', component: WorkInProgressComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: '**', redirectTo: '/home' }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      useHash: true, // required by GitHub Pages: no server-side rewrites
      preloadingStrategy: IdlePreloading,
      scrollPositionRestoration: 'enabled',
      anchorScrolling: 'enabled',
      scrollOffset: [0, 72] // fixed navbar height + margin
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
