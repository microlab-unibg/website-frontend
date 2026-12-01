import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { AdminUser, UserSessionService } from '@services/user-session.service';
import { filter, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavbarComponent implements OnInit, OnDestroy {
  collapsed = true;
  isLogged = false;
  currentUser: AdminUser | undefined;
  showUserMenu = false;
  projectsOpen = false;

  private destroyed$ = new Subject<void>();

  constructor(private userService: UserSessionService, private router: Router, private cdr: ChangeDetectorRef, private host: ElementRef<HTMLElement>) {}

  ngOnInit() {
    this.userService.loggedSubject.pipe(takeUntil(this.destroyed$)).subscribe(isLogged => {
      this.isLogged = isLogged;
      this.cdr.markForCheck();
    });
    this.userService.currentUser$.pipe(takeUntil(this.destroyed$)).subscribe(user => {
      this.currentUser = user;
      this.cdr.markForCheck();
    });
    // Close the mobile menu after every navigation
    this.router.events.pipe(filter(e => e instanceof NavigationEnd), takeUntil(this.destroyed$)).subscribe(() => this.close());
  }

  /** Close the Projects menu when clicking anywhere else */
  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent) {
    if (this.projectsOpen && !this.host.nativeElement.querySelector('.dropdown')?.contains(e.target as Node)) {
      this.projectsOpen = false;
      this.cdr.markForCheck();
    }
  }

  onDropdownBlur(e: FocusEvent) {
    const li = e.currentTarget as HTMLElement;
    if (!li.contains(e.relatedTarget as Node | null)) {
      this.projectsOpen = false;
    }
  }

  close() {
    this.projectsOpen = false;
    this.collapsed = true;
    this.cdr.markForCheck();
  }

  logout() {
    this.showUserMenu = false;
    this.userService.signOut();
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}
