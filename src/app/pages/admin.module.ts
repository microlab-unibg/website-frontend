import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import {
  GoogleLoginProvider,
  GoogleSigninButtonModule,
  SocialAuthServiceConfig,
  SocialLoginModule
} from '@abacritt/angularx-social-login';
import { environment } from '@environments/environment';
import { SharedModule } from '../shared/shared.module';
import { AdminLoginComponent } from '@components/admin-login/admin-login.component';

/** Lazy chunk: the Google Identity script is only loaded when someone opens /admin. */
@NgModule({
  declarations: [AdminLoginComponent],
  imports: [
    SharedModule,
    SocialLoginModule,
    GoogleSigninButtonModule,
    RouterModule.forChild([{ path: '', component: AdminLoginComponent }])
  ],
  providers: [
    {
      provide: 'SocialAuthServiceConfig',
      useValue: {
        autoLogin: false,
        providers: [{ id: GoogleLoginProvider.PROVIDER_ID, provider: new GoogleLoginProvider(environment.google_client_id) }],
        onError: (err: unknown) => console.error(err)
      } as SocialAuthServiceConfig
    }
  ]
})
export class AdminModule {}
