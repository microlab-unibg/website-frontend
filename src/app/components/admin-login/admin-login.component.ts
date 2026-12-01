import { SocialAuthService } from '@abacritt/angularx-social-login';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { AdminUser, UserSessionService } from '@services/user-session.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent implements OnInit, OnDestroy {
  user: AdminUser = {};
  isLogged = false;

  private destroyed$ = new Subject<void>();

  constructor(private authService: SocialAuthService, private userService: UserSessionService) {}

  ngOnInit() {
    this.userService.loggedSubject.pipe(takeUntil(this.destroyed$)).subscribe(isLogged => {
      this.isLogged = isLogged;
      if (isLogged) {
        this.user = this.userService.getCurrentUser();
      }
    });
    this.authService.authState.pipe(takeUntil(this.destroyed$)).subscribe(user => this.userService.saveUserData(user));
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}
