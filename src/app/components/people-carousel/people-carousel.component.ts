import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, NgZone, OnDestroy, OnInit
} from '@angular/core';

export interface Person {
  fullname: string;
  role: string;
  image_link: string;
  page_link: string;
}

export const PEOPLE: Person[] = [
  {
    fullname: "Valerio Re",
    role: "Full Professor",
    image_link: "https://aisberg.unibg.it/rm/public/picture/img/it.cilea.ga.model.Person/141d8aa1-c8c0-43ad-8788-88ab2401ac5a.fragment",
    page_link: 'https://didattica-rubrica.unibg.it/ugov/person/2126'
  },
  {
    fullname: "Massimo Manghisoni",
    role: "Full Professor",
    image_link: "https://aisberg.unibg.it/rm/public/picture/img/it.cilea.ga.model.Person/27040384-f306-4dd6-93fd-594588393cb7.fragment",
    page_link: 'https://didattica-rubrica.unibg.it/ugov/person/3863'
  },
  {
    fullname: "Gianluca Traversi",
    role: "Full Professor",
    image_link: "https://aisberg.unibg.it/rm/public/picture/img/it.cilea.ga.model.Person/58da8ec3-d49a-42dc-87e9-2d63477b442e.fragment",
    page_link: 'https://didattica-rubrica.unibg.it/ugov/person/2025'
  },
  {
    fullname: "Luigi Gaioni",
    role: "Associate Professor",
    image_link: "https://aisberg.unibg.it/rm/public/picture/img/it.cilea.ga.model.Person/167a02fb-b4c7-4cef-bdc9-385b4aa96661.fragment",
    page_link: 'https://didattica-rubrica.unibg.it/ugov/person/1912'
  },
  {
    fullname: "Elisa Riceputi",
    role: "Associate Professor",
    image_link: "https://aisberg.unibg.it/rm/public/picture/img/it.cilea.ga.model.Person/10d2a921-3499-4958-9bf1-589f7c465bbe.fragment",
    page_link: 'https://didattica-rubrica.unibg.it/ugov/person/23631'
  },
  {
    fullname: "Paolo Lazzaroni",
    role: "Research Fellow",
    image_link: "https://pollostrazon.github.io/assets/img/paolo.jpg?10bfe6da33d5d816f5f86be703ef195c",
    page_link: 'https://pollostrazon.github.io/'
  },
  {
    fullname: "Luca Ghislotti",
    role: "Post-Doc Fellow",
    image_link: "https://lucaghislotti.com/assets/img/luca_pic.jpg?7cbaf38f87421a64466fa40d133eccc4",
    page_link: 'https://lucaghislotti.com/'
  },
  {
    fullname: "Giacomo Secci",
    role: "Post-Doc Fellow",
    image_link: "assets/web/people/giacomo.webp",
    page_link: 'https://www.researchgate.net/profile/Giacomo-Secci'
  },
  {
    fullname: "Matteo Verzeroli",
    role: "Ph.D. Student",
    image_link: "assets/web/people/verze.webp",
    page_link: 'https://didattica-rubrica.unibg.it/ugov/person/88527'
  },
  {
    fullname: "Nicola Sana",
    role: "Ph.D. Student",
    image_link: "assets/web/people/nicola.webp",
    page_link: ''
  },
  {
    fullname: "Giulia Signori",
    role: "Ph.D. Student",
    image_link: "assets/web/people/giulia.webp",
    page_link: ''
  },
];

const INTERVAL_MS = 4500;
const TRANSITION = 'transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';

/**
 * Lightweight sliding carousel (keeps ng-bootstrap out of the initial bundle).
 * Slides move with a CSS transform; a clone of the first slide at the end makes the loop seamless.
 * Auto-advances, pauses on hover/focus, when off-screen or the tab is hidden, follows the finger
 * on swipe, supports arrow keys and respects prefers-reduced-motion.
 */
@Component({
  selector: 'app-people-carousel',
  templateUrl: './people-carousel.component.html',
  styleUrls: ['./people-carousel.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PeopleCarouselComponent implements OnInit, OnDestroy {
  readonly people = PEOPLE;
  /** people + clone of the first one */
  readonly slides = [...PEOPLE, PEOPLE[0]];
  /** position in `slides` (0..n) */
  pos = 0;
  transition = TRANSITION;
  dragPx = 0;

  private timer: ReturnType<typeof setInterval> | null = null;
  private paused = false;
  private touchX: number | null = null;
  private touchY = 0;
  private width = 1;
  private observer?: IntersectionObserver;
  private visible = true;
  private readonly reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  private readonly onVisibility = () => this.restart();

  constructor(private cdr: ChangeDetectorRef, private zone: NgZone, private host: ElementRef<HTMLElement>) {}

  /** index of the person shown (for the dots) */
  get index(): number {
    return this.pos % this.people.length;
  }

  get transform(): string {
    return `translate3d(calc(${-this.pos * 100}% + ${this.dragPx}px), 0, 0)`;
  }

  ngOnInit() {
    if (this.reduced) {
      this.transition = 'none';
    }
    this.preload(1);
    document.addEventListener('visibilitychange', this.onVisibility);
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        this.restart();
      });
      this.observer.observe(this.host.nativeElement);
    }
    this.restart();
  }

  ngOnDestroy() {
    this.stop();
    this.observer?.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  next() {
    if (this.pos >= this.people.length) {
      return; // wait for the jump back from the clone
    }
    this.moveTo(this.pos + 1);
  }

  prev() {
    if (this.pos === 0) {
      // jump (without animation) to the clone of the first slide, then slide back
      this.jump(this.people.length);
      requestAnimationFrame(() => requestAnimationFrame(() => this.zone.run(() => this.moveTo(this.people.length - 1))));
    } else {
      this.moveTo(this.pos - 1);
    }
  }

  user(dir: 'prev' | 'next' | number) {
    if (dir === 'prev') {
      this.prev();
    } else if (dir === 'next') {
      this.next();
    } else {
      this.moveTo(dir);
    }
    this.restart();
  }

  /** after sliding onto the clone, snap back to the real first slide */
  onTransitionEnd(e: TransitionEvent) {
    if (e.target === e.currentTarget && this.pos === this.people.length) {
      this.jump(0);
    }
  }

  pause(p: boolean) {
    this.paused = p;
    this.restart();
  }

  touchStart(e: TouchEvent) {
    this.touchX = e.touches[0].clientX;
    this.touchY = e.touches[0].clientY;
    this.width = this.host.nativeElement.clientWidth || 1;
    if (this.pos === this.people.length) {
      this.jump(0);
    }
    this.transition = 'none';
    this.paused = true;
    this.stop();
  }

  touchMove(e: TouchEvent) {
    if (this.touchX === null) {
      return;
    }
    const dx = e.touches[0].clientX - this.touchX;
    const dy = e.touches[0].clientY - this.touchY;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.dragPx = dx;
      this.cdr.markForCheck();
    }
  }

  touchEnd() {
    const dx = this.dragPx;
    this.touchX = null;
    this.dragPx = 0;
    this.transition = this.reduced ? 'none' : TRANSITION;
    if (Math.abs(dx) > Math.min(60, this.width * 0.2)) {
      dx < 0 ? this.next() : this.prev();
    }
    this.cdr.markForCheck();
    this.pause(false);
  }

  /** Warm the cache for the upcoming picture so it never pops in mid-slide */
  private preload(pos: number) {
    const p = this.slides[pos];
    if (p) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = p.image_link;
    }
  }

  private moveTo(pos: number) {
    this.preload(pos + 1);
    this.transition = this.reduced ? 'none' : TRANSITION;
    this.pos = pos;
    this.cdr.markForCheck();
    if (this.reduced && pos === this.people.length) {
      this.pos = 0;
    }
  }

  private jump(pos: number) {
    this.transition = 'none';
    this.pos = pos;
    this.cdr.markForCheck();
    this.cdr.detectChanges();
  }

  private stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private restart() {
    this.stop();
    if (this.paused || this.reduced || !this.visible || document.hidden) {
      return;
    }
    // Timer runs outside Angular: only the slide change triggers change detection
    this.zone.runOutsideAngular(() => {
      this.timer = setInterval(() => this.zone.run(() => this.next()), INTERVAL_MS);
    });
  }
}
