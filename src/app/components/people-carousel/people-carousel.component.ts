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

const INTERVAL_MS = 4000;

/**
 * Lightweight carousel (replaces ngb-carousel, keeping ng-bootstrap out of the initial bundle).
 * Auto-advances, pauses on hover/focus and when the tab is hidden, supports swipe and arrow keys,
 * and respects prefers-reduced-motion.
 */
@Component({
  selector: 'app-people-carousel',
  templateUrl: './people-carousel.component.html',
  styleUrls: ['./people-carousel.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PeopleCarouselComponent implements OnInit, OnDestroy {
  readonly people = PEOPLE;
  index = 0;

  private timer: ReturnType<typeof setInterval> | null = null;
  private paused = false;
  private touchX: number | null = null;
  private observer?: IntersectionObserver;
  private visible = true;
  private readonly onVisibility = () => this.restart();

  constructor(private cdr: ChangeDetectorRef, private zone: NgZone, private host: ElementRef<HTMLElement>) {}

  ngOnInit() {
    // Preload the next picture so slides change without a blank frame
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

  go(i: number) {
    const n = this.people.length;
    this.index = (i + n) % n;
    this.preload(this.index + 1);
    this.cdr.markForCheck();
  }

  next() { this.go(this.index + 1); }
  prev() { this.go(this.index - 1); }

  user(i: number) {
    this.go(i);
    this.restart();
  }

  pause(p: boolean) {
    this.paused = p;
    this.restart();
  }

  touchStart(e: TouchEvent) {
    this.touchX = e.touches[0].clientX;
    this.pause(true);
  }

  touchEnd(e: TouchEvent) {
    if (this.touchX !== null) {
      const dx = e.changedTouches[0].clientX - this.touchX;
      if (Math.abs(dx) > 40) {
        dx < 0 ? this.next() : this.prev();
      }
    }
    this.touchX = null;
    this.pause(false);
  }

  private preload(i: number) {
    const p = this.people[i % this.people.length];
    if (p) {
      const img = new Image();
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.src = p.image_link;
    }
  }

  private stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private restart() {
    this.stop();
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (this.paused || reduced || !this.visible || document.hidden) {
      return;
    }
    // Run the timer outside Angular: only the slide change triggers change detection
    this.zone.runOutsideAngular(() => {
      this.timer = setInterval(() => this.zone.run(() => this.next()), INTERVAL_MS);
    });
  }
}
