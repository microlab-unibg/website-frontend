import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';

/** Subset of the Google SocialUser that the site actually uses. */
export interface AdminUser {
  name?: string;
  email?: string;
  photoUrl?: string;
}

const STORAGE_KEY = 'microlab-user';

@Injectable({
  providedIn: 'root'
})
export class UserSessionService {
  private forbiddenPaths = ['/thesis-proposals/thesis-form'];
  private authorized = [
    'luigi.gaioni@unibg.it',
    'gianluca.traversi@unibg.it',
    'massimo.manghisoni@unibg.it',
    'valerio.re@unibg.it',
    'elisa.riceputi@unibg.it',
    'andrea.galliani@unibg.it',
    'paolo.lazzaroni@unibg.it',
    'luca.ghislotti@unibg.it',
    'stefano.sanvito@unibg.it',
    'matteo.verzeroli@unibg.it'
  ];

  readonly currentUserSubject: BehaviorSubject<AdminUser>;
  readonly currentUser$: Observable<AdminUser>;
  readonly loggedSubject: BehaviorSubject<boolean>;
  readonly logged$: Observable<boolean>;

  constructor(private router: Router) {
    const user = this.getCurrentUser();
    this.currentUserSubject = new BehaviorSubject<AdminUser>(user);
    this.currentUser$ = this.currentUserSubject.asObservable();
    this.loggedSubject = new BehaviorSubject<boolean>(!!user.email && this.isAuthorized(user.email));
    this.logged$ = this.loggedSubject.asObservable();
  }

  private isAuthorized(email: string): boolean {
    return this.authorized.includes(email.toLowerCase());
  }

  getCurrentUser(): AdminUser {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') ?? {};
    } catch {
      return {};
    }
  }

  saveUserData(user: AdminUser | null) {
    if (user?.email && this.isAuthorized(user.email)) {
      const stored: AdminUser = { name: user.name, email: user.email, photoUrl: user.photoUrl };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      } catch { /* private mode: keep the session in memory only */ }
      this.currentUserSubject.next(stored);
      this.loggedSubject.next(true);
    } else if (user) {
      this.loggedSubject.next(false);
      this.router.navigate(['/unauthorized']);
    }
  }

  signOut(): void {
    this.loggedSubject.next(false);
    this.currentUserSubject.next({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch { /* ignore */ }
    if (this.forbiddenPaths.some(p => this.router.url.startsWith(p))) {
      this.router.navigate(['/thesis-proposals']);
    }
  }
}
