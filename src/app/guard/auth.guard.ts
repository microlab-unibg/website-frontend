import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { UserSessionService } from '@services/user-session.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private userService: UserSessionService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    return this.userService.loggedSubject.value ? true : this.router.parseUrl('/admin');
  }
}
